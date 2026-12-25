import ts from 'typescript'

/**
 * Text that a component module writes itself instead of reading it from its labels.
 */
export type FixedLabel = {
    text: string
    line: number
}

type Declaration = ts.VariableDeclaration | ts.ParameterDeclaration | ts.BindingElement | ts.ImportSpecifier

type ScopedDeclaration = {
    scope: ts.Node
    node: Declaration
}

type Declarations = ReadonlyMap<string, readonly ScopedDeclaration[]>

const LABELS_TYPE_PATTERN = /^SharpeningLabels(?:\[|$)/
const DEFAULT_LABELS_NAME_PATTERN = /(?:^|_)LABELS$/
const CJK_PATTERN = /[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
const WORD_PATTERN = /\p{L}{2,}/u
const SURROUNDING_SYMBOL_PATTERN = /^[^\p{L}]+|[^\p{L}]+$/gu
const JSX_ENTITY_PATTERN = /&#?\w+;/g
const WHITESPACE_PATTERN = /\s+/g
const TEXT_NAME_PATTERN =
    /^(?:alt|description|label|placeholder|title|aria-(?:description|label|placeholder|roledescription|valuetext))$|(?:Description|Label|Message|Placeholder|Title)$/
const CLASS_NAME_PATTERN = /^class/
const ERROR_CLASS_PATTERN = /Error$/
const CONSOLE_OBJECT = 'console'
const TOAST_FUNCTION = 'toast'
const FORMAT_FUNCTIONS = new Set(['formatLabel', 'formatLabelParts'])
const FALLBACK_OPERATORS = new Set([ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.PlusToken])
const LANGUAGE_NEUTRAL_TEXTS = new Set(['CAUTION', 'ESC', 'IMPORTANT', 'MARKDOWN · GFM', 'NOTE', 'TIP', 'WARNING', 'https://example.com', 'ms'])

const isTextLiteral = (node: ts.Node) => ts.isStringLiteralLike(node) || ts.isTemplateExpression(node) || ts.isJsxText(node)

const readWords = (node: ts.Node) => {
    if (ts.isTemplateExpression(node)) {
        return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' ')
    }

    if (ts.isJsxText(node)) {
        return node.text.replace(JSX_ENTITY_PATTERN, ' ')
    }

    return ts.isStringLiteralLike(node) ? node.text : ''
}

const readPropertyName = (node: ts.PropertyAssignment) => (ts.isComputedPropertyName(node.name) ? '' : node.name.text)

const isValueWrapper = (node: ts.Node) =>
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isConditionalExpression(node) ||
    ts.isBinaryExpression(node) ||
    ts.isTemplateSpan(node) ||
    ts.isTemplateExpression(node) ||
    ts.isPropertyAssignment(node) ||
    ts.isObjectLiteralExpression(node) ||
    ts.isArrayLiteralExpression(node) ||
    ts.isJsxExpression(node)

const findValueOwner = (node: ts.Node): ts.Node => (isValueWrapper(node.parent) ? findValueOwner(node.parent) : node.parent)

const findScope = (node: ts.Node): ts.Node => (ts.isBlock(node) || ts.isSourceFile(node) || ts.isFunctionLike(node) ? node : findScope(node.parent))

const isModuleFunctionParameter = (node: ts.Node): boolean => {
    if (ts.isBindingElement(node) || ts.isObjectBindingPattern(node) || ts.isArrayBindingPattern(node)) {
        return isModuleFunctionParameter(node.parent)
    }

    return ts.isParameter(node) && ts.isVariableDeclaration(node.parent.parent) && ts.isSourceFile(findScope(node.parent.parent))
}

const isDeclaration = (node: ts.Node): node is Declaration =>
    ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node) || ts.isImportSpecifier(node)

const collectDeclarations = (nodes: readonly ts.Node[]) =>
    nodes.reduce<Map<string, readonly ScopedDeclaration[]>>((declarations, node) => {
        if (!isDeclaration(node) || !ts.isIdentifier(node.name)) {
            return declarations
        }

        const name = node.name.text

        return declarations.set(name, [...(declarations.get(name) ?? []), { scope: findScope(node.parent), node }])
    }, new Map())

const findDeclaration = (identifier: ts.Identifier, declarations: Declarations) =>
    (declarations.get(identifier.text) ?? [])
        .filter(({ scope }) => scope.pos <= identifier.pos && identifier.end <= scope.end)
        .reduce<ScopedDeclaration | null>((nearest, candidate) => (nearest && nearest.scope.pos > candidate.scope.pos ? nearest : candidate), null)
        ?.node

const takesName = (element: ts.ArrayBindingElement, name: string) => {
    if (!ts.isBindingElement(element) || element.dotDotDotToken) {
        return false
    }

    const taken = element.propertyName ?? element.name

    return (ts.isIdentifier(taken) || ts.isStringLiteral(taken)) && taken.text === name
}

const canCarryProp = (spread: ts.Expression, name: string, declarations: Declarations): boolean => {
    const declaration = ts.isIdentifier(spread) ? findDeclaration(spread, declarations) : undefined

    if (!declaration) {
        return false
    }

    if (!ts.isBindingElement(declaration)) {
        return isModuleFunctionParameter(declaration)
    }

    const { elements, parent: owner } = declaration.parent

    if (!declaration.dotDotDotToken || elements.some((element) => takesName(element, name))) {
        return false
    }

    return ts.isVariableDeclaration(owner)
        ? owner.initializer !== undefined && canCarryProp(owner.initializer, name, declarations)
        : isModuleFunctionParameter(owner)
}

const isReplaceableAttribute = (node: ts.Node, declarations: Declarations) => {
    if (!ts.isJsxAttribute(node)) {
        return false
    }

    const { properties } = node.parent

    return properties
        .slice(properties.indexOf(node) + 1)
        .some((property) => ts.isJsxSpreadAttribute(property) && canCarryProp(property.expression, node.name.getText(), declarations))
}

const isPartOfObject = (node: ts.Node): boolean =>
    isValueWrapper(node.parent) && (ts.isObjectLiteralExpression(node.parent) || isPartOfObject(node.parent))

const isDefaultText = (node: ts.Node, declarations: Declarations) => {
    const owner = findValueOwner(node)

    return (
        (ts.isVariableDeclaration(owner) && LABELS_TYPE_PATTERN.test(owner.type?.getText() ?? '')) ||
        isModuleFunctionParameter(owner) ||
        (isReplaceableAttribute(owner, declarations) && !isPartOfObject(node))
    )
}

const isDeveloperMessage = (node: ts.Node) => {
    const owner = findValueOwner(node)

    if (ts.isNewExpression(owner)) {
        return ERROR_CLASS_PATTERN.test(owner.expression.getText())
    }

    return ts.isCallExpression(owner) && owner.expression.getText().startsWith(`${CONSOLE_OBJECT}.`)
}

const isClassNameValue = (node: ts.Node): boolean =>
    isValueWrapper(node) && ((ts.isPropertyAssignment(node) && CLASS_NAME_PATTERN.test(readPropertyName(node))) || isClassNameValue(node.parent))

const collectNodes = (root: ts.Node): readonly ts.Node[] => {
    const children: ts.Node[] = []
    ts.forEachChild(root, (child) => {
        children.push(child)
    })

    return [root, ...children.flatMap(collectNodes)]
}

const isDefaultLabelsImport = ({ propertyName, name }: ts.ImportSpecifier) => DEFAULT_LABELS_NAME_PATTERN.test((propertyName ?? name).text)

const resolveValues = (expression: ts.Expression, declarations: Declarations, visited: readonly ts.Node[] = []): readonly ts.Expression[] => {
    const resolve = (nested: ts.Expression | undefined) =>
        nested && !visited.includes(nested) ? resolveValues(nested, declarations, [...visited, expression]) : []

    const resolveProperties = (object: ts.Expression, propertyName: string | null) =>
        resolve(object).flatMap((value) => {
            if (ts.isIdentifier(value)) {
                return [expression]
            }

            const properties = ts.isObjectLiteralExpression(value) ? value.properties : []

            return properties.flatMap((property) =>
                ts.isPropertyAssignment(property) && (propertyName === null || readPropertyName(property) === propertyName)
                    ? resolve(property.initializer)
                    : [],
            )
        })

    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression)) {
        return resolve(expression.expression)
    }

    if (ts.isTemplateExpression(expression)) {
        return [expression, ...expression.templateSpans.flatMap((span) => resolve(span.expression))]
    }

    if (ts.isConditionalExpression(expression)) {
        return [...resolve(expression.whenTrue), ...resolve(expression.whenFalse)]
    }

    if (ts.isBinaryExpression(expression)) {
        const operator = expression.operatorToken.kind

        if (FALLBACK_OPERATORS.has(operator)) {
            return [...resolve(expression.left), ...resolve(expression.right)]
        }

        return operator === ts.SyntaxKind.AmpersandAmpersandToken ? resolve(expression.right) : []
    }

    if (ts.isIdentifier(expression)) {
        const declaration = findDeclaration(expression, declarations)

        if (declaration && ts.isImportSpecifier(declaration)) {
            return isDefaultLabelsImport(declaration) ? [expression] : []
        }

        return declaration && ts.isVariableDeclaration(declaration) ? resolve(declaration.initializer) : []
    }

    if (ts.isPropertyAccessExpression(expression)) {
        return resolveProperties(expression.expression, expression.name.text)
    }

    if (ts.isElementAccessExpression(expression)) {
        return resolveProperties(expression.expression, null)
    }

    if (ts.isCallExpression(expression) && FORMAT_FUNCTIONS.has(expression.expression.getText())) {
        return resolve(expression.arguments[0])
    }

    return [expression]
}

const findVisibleExpression = (node: ts.Node) => {
    if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
        return node.expression
    }

    if (ts.isJsxAttribute(node) && TEXT_NAME_PATTERN.test(node.name.getText())) {
        return node.initializer && ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer
    }

    if (ts.isPropertyAssignment(node) && TEXT_NAME_PATTERN.test(readPropertyName(node)) && !isClassNameValue(node)) {
        return node.initializer
    }

    if (ts.isCallExpression(node) && node.expression.getText().split('.')[0] === TOAST_FUNCTION) {
        return node.arguments[0]
    }

    return undefined
}

const isTranslatableText = (node: ts.Node) => {
    const words = readWords(node)

    return WORD_PATTERN.test(words) && !LANGUAGE_NEUTRAL_TEXTS.has(words.replace(SURROUNDING_SYMBOL_PATTERN, ''))
}

const isImportedLabelRead = (node: ts.Node) => ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)

/**
 * Finds the text a component module writes into its markup, accessible names or toasts. Defaults that a caller can replace, messages for developers and language-neutral marks are not reported. An imported `*_LABELS` constant read in such a place is reported, because it ignores the labels of the caller.
 */
export const findFixedLabels = (source: string, fileName: string): readonly FixedLabel[] => {
    const sourceFile = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true)
    const nodes = collectNodes(sourceFile)
    const declarations = collectDeclarations(nodes)
    const isAllowed = (node: ts.Node) => isDefaultText(node, declarations) || isDeveloperMessage(node)

    const cjkTexts = nodes.filter((node) => isTextLiteral(node) && CJK_PATTERN.test(readWords(node)) && !isAllowed(node))
    const visibleTexts = nodes
        .filter((node) => !isReplaceableAttribute(node, declarations) && !(ts.isPropertyAssignment(node) && isAllowed(node)))
        .flatMap((node) => {
            const expression = findVisibleExpression(node)

            return expression ? resolveValues(expression, declarations) : []
        })
    const translatableTexts = [...nodes.filter(ts.isJsxText), ...visibleTexts].filter(
        (node) => isImportedLabelRead(node) || (isTextLiteral(node) && isTranslatableText(node)),
    )

    return Array.from(new Set<ts.Node>([...cjkTexts, ...translatableTexts]))
        .sort((left, right) => left.pos - right.pos)
        .map((node) => {
            const written = node.getText()
            const text = written.trim()
            const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart() + written.indexOf(text))

            return { text: text.replace(WHITESPACE_PATTERN, ' '), line: line + 1 }
        })
}
