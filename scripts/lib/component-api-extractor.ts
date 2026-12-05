import path from 'node:path'
import ts from 'typescript'

/**
 * Where a documented prop comes from: declared by the component, generated from a `cva` variant, or inherited but given a new default.
 */
export type ExtractedPropOrigin = 'own' | 'variant' | 'override'

/**
 * A prop that the component itself declares or changes.
 */
export type ExtractedProp = {
    name: string
    type: string
    isRequired: boolean
    defaultValue: string | null
    origin: ExtractedPropOrigin
    cvaName: string | null
    values: readonly string[] | null
}

/**
 * The element, primitive, component or external type whose remaining props an export forwards.
 */
export type ExtractedBase = {
    kind: 'element' | 'primitive' | 'component' | 'type'
    name: string
    module: string | null
    omittedProps: readonly string[]
}

/**
 * Public export of a component module.
 */
export type ExtractedExport = {
    name: string
    kind: 'component' | 'variants' | 'function' | 'type'
    aliasOf: string | null
    dataSlots: readonly string[]
    bases: readonly ExtractedBase[]
    props: readonly ExtractedProp[]
}

type CvaOption = {
    name: string
    values: readonly string[]
    defaultValue: string | null
}

type CvaDefinition = {
    name: string
    variantsNode: ts.ObjectLiteralExpression
    options: readonly CvaOption[]
}

const COMPONENT_PROPS_HELPERS = new Set(['ComponentProps', 'ComponentPropsWithoutRef', 'ComponentPropsWithRef'])
const OMIT_HELPER = 'Omit'
const VARIANT_PROPS_HELPER = 'VariantProps'
const FC_TYPE_NAMES = new Set(['FC', 'FunctionComponent'])
const CVA_CALLEE = 'cva'
const DATA_SLOT_ATTRIBUTE = 'data-slot'
const PACKAGE_COMPONENT_IMPORT_PREFIX = '@sharpening/shadcn'
const NODE_MODULES_SEGMENT = `${path.sep}node_modules${path.sep}`
const TRAILING_UNDEFINED_PATTERN = /(?:\s*\|\s*undefined)+$/
const TYPE_QUERY_KEYWORD = 'typeof '
const TYPE_FORMAT_FLAGS = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope

const normalizeTypeText = (text: string) => text.replace(/\s+/g, ' ').trim()

const isPackageSource = (node: ts.Node) => !node.getSourceFile().fileName.includes(NODE_MODULES_SEGMENT)

const getPropertyNameText = (name: ts.PropertyName) => {
    if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
        return name.text
    }

    return name.getText()
}

const quoteLiteral = (value: string) => `'${value}'`

const toLiteralValue = (node: ts.Expression) => {
    if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) {
        return node.text
    }

    return node.getText()
}

const findProperty = (objectNode: ts.ObjectLiteralExpression, name: string) =>
    objectNode.properties.find(
        (property): property is ts.PropertyAssignment => ts.isPropertyAssignment(property) && getPropertyNameText(property.name) === name,
    )

const parseCvaDefinition = (declaration: ts.VariableDeclaration): CvaDefinition | null => {
    const initializer = declaration.initializer

    if (!initializer || !ts.isCallExpression(initializer) || !ts.isIdentifier(initializer.expression) || initializer.expression.text !== CVA_CALLEE) {
        return null
    }

    const config = initializer.arguments[1]
    const variantsNode = config && ts.isObjectLiteralExpression(config) ? findProperty(config, 'variants')?.initializer : undefined

    if (!config || !ts.isObjectLiteralExpression(config) || !variantsNode || !ts.isObjectLiteralExpression(variantsNode)) {
        return null
    }

    const defaultsNode = findProperty(config, 'defaultVariants')?.initializer
    const defaults = defaultsNode && ts.isObjectLiteralExpression(defaultsNode) ? defaultsNode : null

    const options = variantsNode.properties.filter(ts.isPropertyAssignment).map((property) => {
        const name = getPropertyNameText(property.name)
        const valuesNode = property.initializer
        const values = ts.isObjectLiteralExpression(valuesNode)
            ? valuesNode.properties.filter(ts.isPropertyAssignment).map((value) => getPropertyNameText(value.name))
            : []
        const defaultNode = defaults ? findProperty(defaults, name)?.initializer : undefined

        return { name, values, defaultValue: defaultNode ? quoteLiteral(toLiteralValue(defaultNode)) : null }
    })

    return { name: declaration.name.getText(), variantsNode, options }
}

const collectVariableDeclarations = (sourceFile: ts.SourceFile) =>
    sourceFile.statements.filter(ts.isVariableStatement).flatMap((statement) => [...statement.declarationList.declarations])

const findImportOf = (sourceFile: ts.SourceFile, localName: string) => {
    const importDeclaration = sourceFile.statements.filter(ts.isImportDeclaration).find((statement) => {
        const bindings = statement.importClause?.namedBindings
        return bindings !== undefined && ts.isNamedImports(bindings) && bindings.elements.some((element) => element.name.text === localName)
    })
    const bindings = importDeclaration?.importClause?.namedBindings

    if (!importDeclaration || !bindings || !ts.isNamedImports(bindings) || !ts.isStringLiteral(importDeclaration.moduleSpecifier)) {
        return null
    }

    const element = bindings.elements.find((entry) => entry.name.text === localName)

    return { module: importDeclaration.moduleSpecifier.text, importedName: element?.propertyName?.getText() ?? localName }
}

const toPackageModule = (fromFile: string, specifier: string) => {
    if (!specifier.startsWith('.')) {
        return specifier
    }

    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile.split(path.sep).join('/')), specifier))
    const segments = resolved.split('/')

    return `${PACKAGE_COMPONENT_IMPORT_PREFIX}/${segments.slice(-2).join('/')}`
}

const ownModuleOf = (sourceFile: ts.SourceFile) =>
    `${PACKAGE_COMPONENT_IMPORT_PREFIX}/components/${path.basename(sourceFile.fileName).replace(/\.tsx?$/, '')}`

const collectStringLiterals = (node: ts.TypeNode): readonly string[] => {
    if (ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)) {
        return [node.literal.text]
    }

    if (ts.isUnionTypeNode(node)) {
        return node.types.flatMap(collectStringLiterals)
    }

    return []
}

const getEntityRoot = (name: ts.EntityName): ts.Identifier => (ts.isIdentifier(name) ? name : getEntityRoot(name.left))

const createBaseResolver = (checker: ts.TypeChecker) => {
    const resolveQueryBase = (exprName: ts.EntityName, omittedProps: readonly string[]): ExtractedBase => {
        const sourceFile = exprName.getSourceFile()
        const root = getEntityRoot(exprName)
        const memberPath = exprName.getText().split('.').slice(1)
        const imported = findImportOf(sourceFile, root.text)

        if (!imported) {
            return { kind: 'component', name: exprName.getText(), module: ownModuleOf(sourceFile), omittedProps }
        }

        const module = toPackageModule(sourceFile.fileName, imported.module)
        const isLocal = module.startsWith(PACKAGE_COMPONENT_IMPORT_PREFIX)

        return {
            kind: isLocal ? 'component' : 'primitive',
            name: [imported.importedName, ...memberPath].join('.'),
            module,
            omittedProps,
        }
    }

    const resolveBases = (node: ts.TypeNode, omittedProps: readonly string[] = []): readonly ExtractedBase[] => {
        if (ts.isParenthesizedTypeNode(node)) {
            return resolveBases(node.type, omittedProps)
        }

        if (ts.isIntersectionTypeNode(node)) {
            return node.types.flatMap((member) => resolveBases(member, omittedProps))
        }

        if (!ts.isTypeReferenceNode(node)) {
            return []
        }

        const helperName = ts.isIdentifier(node.typeName) ? node.typeName.text : node.typeName.right.text
        const [firstArgument, secondArgument] = node.typeArguments ?? []

        if (COMPONENT_PROPS_HELPERS.has(helperName) && firstArgument) {
            const literals = collectStringLiterals(firstArgument)

            if (literals.length > 0) {
                return literals.map((element) => ({ kind: 'element', name: element, module: null, omittedProps }))
            }

            return ts.isTypeQueryNode(firstArgument) ? [resolveQueryBase(firstArgument.exprName, omittedProps)] : []
        }

        if (helperName === OMIT_HELPER && firstArgument) {
            return resolveBases(firstArgument, [...omittedProps, ...(secondArgument ? collectStringLiterals(secondArgument) : [])])
        }

        if (helperName === VARIANT_PROPS_HELPER) {
            return []
        }

        const symbol = checker.getSymbolAtLocation(node.typeName)
        const resolved = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
        const declaration = resolved?.declarations?.[0]

        if (declaration && isPackageSource(declaration) && ts.isTypeAliasDeclaration(declaration)) {
            return resolveBases(declaration.type, omittedProps)
        }

        const imported = findImportOf(node.getSourceFile(), node.typeName.getText())

        if (!imported) {
            return []
        }

        return [{ kind: 'type', name: imported.importedName, module: toPackageModule(node.getSourceFile().fileName, imported.module), omittedProps }]
    }

    return resolveBases
}

const collectDataSlots = (node: ts.Node) => {
    const slots: string[] = []

    const visit = (child: ts.Node) => {
        if (
            ts.isJsxAttribute(child) &&
            child.name.getText() === DATA_SLOT_ATTRIBUTE &&
            child.initializer &&
            ts.isStringLiteral(child.initializer) &&
            !slots.includes(child.initializer.text)
        ) {
            slots.push(child.initializer.text)
        }

        ts.forEachChild(child, visit)
    }

    visit(node)

    return slots
}

const getComponentFunction = (declaration: ts.VariableDeclaration) => {
    const initializer = declaration.initializer

    if (initializer && (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer))) {
        return initializer
    }

    return null
}

const resolveConstantText = (expression: ts.Expression) => {
    if (!ts.isIdentifier(expression)) {
        return expression.getText()
    }

    const constant = collectVariableDeclarations(expression.getSourceFile()).find((declaration) => declaration.name.getText() === expression.text)
    const initializer = constant?.initializer

    if (initializer && (ts.isLiteralExpression(initializer) || ts.isPrefixUnaryExpression(initializer))) {
        return initializer.getText()
    }

    return expression.getText()
}

const collectDestructuredDefaults = (declaration: ts.VariableDeclaration) => {
    const parameterName = getComponentFunction(declaration)?.parameters[0]?.name

    if (!parameterName || !ts.isObjectBindingPattern(parameterName)) {
        return new Map<string, string>()
    }

    return new Map(
        parameterName.elements.flatMap((element) => {
            if (!element.initializer || element.dotDotDotToken) {
                return []
            }

            const propName = element.propertyName ? getPropertyNameText(element.propertyName) : element.name.getText()
            return [[propName, normalizeTypeText(resolveConstantText(element.initializer))] as const]
        }),
    )
}

const getPropsTypeNode = (declaration: ts.VariableDeclaration) => {
    const annotation = declaration.type

    if (annotation && ts.isTypeReferenceNode(annotation) && FC_TYPE_NAMES.has(annotation.typeName.getText())) {
        return annotation.typeArguments?.[0] ?? null
    }

    return getComponentFunction(declaration)?.parameters[0]?.type ?? null
}

/**
 * Creates a TypeScript program for the given component files using the compiler options of a tsconfig file.
 */
export const createComponentProgram = (filePaths: readonly string[], tsconfigPath: string) => {
    const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile)

    if (configFile.error) {
        throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'))
    }

    const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(tsconfigPath))

    return ts.createProgram({ rootNames: [...filePaths], options: parsed.options })
}

/**
 * Extracts the public exports of a component module: kinds, data-slot names, forwarded bases and the props the component declares or changes.
 */
export const extractComponentApi = (program: ts.Program, filePath: string) => {
    const checker = program.getTypeChecker()
    const sourceFile = program.getSourceFile(filePath)
    const moduleSymbol = sourceFile ? checker.getSymbolAtLocation(sourceFile) : undefined

    if (!sourceFile || !moduleSymbol) {
        throw new Error(`Component module not found in program: ${filePath}`)
    }

    const resolveBases = createBaseResolver(checker)
    const cvaCache = new Map<ts.SourceFile, readonly CvaDefinition[]>()

    const getCvaDefinitions = (file: ts.SourceFile) => {
        const cached = cvaCache.get(file)

        if (cached) {
            return cached
        }

        const definitions = collectVariableDeclarations(file).flatMap((declaration) => parseCvaDefinition(declaration) ?? [])
        cvaCache.set(file, definitions)

        return definitions
    }

    const findCvaOption = (declaration: ts.Declaration) => {
        const container = declaration.parent

        if (!ts.isPropertyAssignment(declaration) || !ts.isObjectLiteralExpression(container)) {
            return null
        }

        const definition = getCvaDefinitions(declaration.getSourceFile()).find((entry) => entry.variantsNode === container)
        const option = definition?.options.find((entry) => entry.name === getPropertyNameText(declaration.name))

        return definition && option ? { definition, option } : null
    }

    const resolveUnionValues = (typeNode: ts.TypeNode): readonly string[] | null => {
        const literals = collectStringLiterals(typeNode)
        const members = ts.isUnionTypeNode(typeNode) ? typeNode.types : [typeNode]
        const isLiteralUnion = members.every(
            (member) =>
                (ts.isLiteralTypeNode(member) && ts.isStringLiteral(member.literal)) ||
                member.kind === ts.SyntaxKind.UndefinedKeyword ||
                (ts.isLiteralTypeNode(member) && member.literal.kind === ts.SyntaxKind.NullKeyword),
        )

        if (ts.isUnionTypeNode(typeNode) && isLiteralUnion && literals.length > 1) {
            return literals
        }

        if (ts.isTypeOperatorNode(typeNode)) {
            const members = checker.getTypeFromTypeNode(typeNode)
            const memberTypes = members.isUnion() ? members.types : [members]
            const values = memberTypes.flatMap((member) => (member.isStringLiteral() ? [member.value] : []))

            return values.length > 1 && values.length === memberTypes.length ? values : null
        }

        if (!ts.isTypeReferenceNode(typeNode)) {
            return null
        }

        const symbol = checker.getSymbolAtLocation(typeNode.typeName)
        const resolved = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
        const aliasDeclaration = resolved?.declarations?.find(ts.isTypeAliasDeclaration)

        return aliasDeclaration ? resolveUnionValues(aliasDeclaration.type) : null
    }

    const extractProps = (declaration: ts.VariableDeclaration, exportSymbol: ts.Symbol) => {
        const signature = checker.getTypeOfSymbolAtLocation(exportSymbol, declaration).getCallSignatures()[0]
        const parameter = signature?.getParameters()[0]

        if (!parameter) {
            return []
        }

        const propsType = checker.getTypeOfSymbolAtLocation(parameter, declaration)
        const defaults = collectDestructuredDefaults(declaration)

        return checker.getPropertiesOfType(propsType).flatMap((property): readonly ExtractedProp[] => {
            const declarations = property.declarations ?? []
            const ownDeclaration = declarations.find(isPackageSource)
            const destructuredDefault = defaults.get(property.name) ?? null

            if (!ownDeclaration && destructuredDefault === null) {
                return []
            }

            const isRequired = (property.flags & ts.SymbolFlags.Optional) === 0
            const cva = ownDeclaration ? findCvaOption(ownDeclaration) : null

            if (cva) {
                return [
                    {
                        name: property.name,
                        type: cva.option.values.map(quoteLiteral).join(' | '),
                        isRequired,
                        defaultValue: destructuredDefault ?? cva.option.defaultValue,
                        origin: 'variant',
                        cvaName: cva.definition.name,
                        values: cva.option.values,
                    },
                ]
            }

            const typedDeclaration = (ownDeclaration ? [ownDeclaration] : declarations).find(
                (entry): entry is ts.PropertySignature | ts.PropertyDeclaration =>
                    (ts.isPropertySignature(entry) || ts.isPropertyDeclaration(entry)) && entry.type !== undefined,
            )
            const typeNode = typedDeclaration?.type
            const values = typeNode ? resolveUnionValues(typeNode) : null
            const typeText = typeNode
                ? normalizeTypeText(typeNode.getText()).replace(TRAILING_UNDEFINED_PATTERN, '')
                : checker.typeToString(
                      checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(property, declaration)),
                      undefined,
                      TYPE_FORMAT_FLAGS,
                  )

            return [
                {
                    name: property.name,
                    type: values && typeText.includes(TYPE_QUERY_KEYWORD) ? values.map(quoteLiteral).join(' | ') : typeText,
                    isRequired,
                    defaultValue: destructuredDefault,
                    origin: ownDeclaration ? 'own' : 'override',
                    cvaName: null,
                    values,
                },
            ]
        })
    }

    const localDeclarations = new Map(collectVariableDeclarations(sourceFile).map((declaration) => [declaration.name.getText(), declaration]))

    const exportSymbols = checker
        .getExportsOfModule(moduleSymbol)
        .map((symbol) => ({ symbol, position: symbol.declarations?.[0]?.getStart() ?? 0 }))
        .sort((left, right) => left.position - right.position)
        .map(({ symbol }) => symbol)

    const extracted = exportSymbols.map((symbol): ExtractedExport => {
        const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
        const declaration = localDeclarations.get(symbol.name)
        const empty = { aliasOf: null, dataSlots: [], bases: [], props: [] }

        if ((resolved.flags & ts.SymbolFlags.Value) === 0) {
            return { name: symbol.name, kind: 'type', ...empty }
        }

        if (!declaration) {
            return { name: symbol.name, kind: /^[A-Z]/.test(symbol.name) ? 'component' : 'function', ...empty }
        }

        if (parseCvaDefinition(declaration)) {
            return { name: symbol.name, kind: 'variants', ...empty }
        }

        if (!/^[A-Z]/.test(symbol.name)) {
            return { name: symbol.name, kind: 'function', ...empty }
        }

        const aliasTarget = declaration.initializer && ts.isIdentifier(declaration.initializer) ? declaration.initializer.text : null
        const propsTypeNode = getPropsTypeNode(declaration)

        return {
            name: symbol.name,
            kind: 'component',
            aliasOf: aliasTarget,
            dataSlots: collectDataSlots(declaration),
            bases: propsTypeNode ? resolveBases(propsTypeNode) : [],
            props: extractProps(declaration, symbol),
        }
    })

    return extracted.map((entry) => {
        const target = entry.aliasOf ? extracted.find((candidate) => candidate.name === entry.aliasOf) : undefined
        return target ? { ...entry, dataSlots: target.dataSlots, bases: target.bases, props: target.props } : entry
    })
}
