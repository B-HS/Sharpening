import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'
import { collectFiles } from './collect-files'

/**
 * Source location and import specifier span found in a TypeScript module.
 */
export type ModuleSpecifier = {
    specifier: string
    start: number
    end: number
}

const DIST_OUTPUT_EXTENSIONS = ['.js', '.d.ts'] as const
const JS_EXTENSION = '.js'

/**
 * Collects every static, re-export, dynamic and type-level import specifier of a TypeScript or JavaScript module.
 */
export const collectModuleSpecifiers = (source: string, fileName: string): readonly ModuleSpecifier[] => {
    const sourceFile = ts.createSourceFile(
        fileName,
        source,
        ts.ScriptTarget.Latest,
        true,
        fileName.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    )
    const found: ModuleSpecifier[] = []

    const pushLiteral = (literal: ts.Node | undefined) => {
        if (!literal || !ts.isStringLiteralLike(literal)) {
            return
        }

        found.push({ specifier: literal.text, start: literal.getStart(sourceFile) + 1, end: literal.getEnd() - 1 })
    }

    const visit = (node: ts.Node) => {
        if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
            pushLiteral(node.moduleSpecifier)
        }

        if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
            pushLiteral(node.arguments[0])
        }

        if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
            pushLiteral(node.argument.literal)
        }

        ts.forEachChild(node, visit)
    }

    visit(sourceFile)

    return found
}

/**
 * Replaces import specifiers in place while preserving the rest of the module text byte for byte.
 */
export const rewriteModuleSpecifiers = (source: string, fileName: string, rewrite: (specifier: string) => string) =>
    collectModuleSpecifiers(source, fileName).reduceRight(
        (text, { specifier, start, end }) => `${text.slice(0, start)}${rewrite(specifier)}${text.slice(end)}`,
        source,
    )

/**
 * Returns true for `./` and `../` specifiers that point inside the package.
 */
export const isRelativeSpecifier = (specifier: string) => specifier.startsWith('./') || specifier.startsWith('../')

/**
 * Appends `.js` to extensionless relative specifiers so emitted ESM and declarations resolve under Node ESM and `nodenext`.
 */
export const appendJsExtensions = (source: string, fileName: string, hasOutputModule: (specifier: string) => boolean) =>
    rewriteModuleSpecifiers(source, fileName, (specifier) => {
        if (!isRelativeSpecifier(specifier) || specifier.endsWith(JS_EXTENSION)) {
            return specifier
        }

        if (!hasOutputModule(specifier)) {
            throw new Error(`Unresolved relative import ${specifier} in ${fileName}`)
        }

        return `${specifier}${JS_EXTENSION}`
    })

/**
 * Rewrites the relative imports of every `.js` and `.d.ts` file emitted by tsc under `distDir` to explicit `.js` specifiers and returns the processed file paths.
 */
export const fixDistImports = async (distDir: string) => {
    const outputFiles = (await collectFiles(path.resolve(distDir))).filter((filePath) =>
        DIST_OUTPUT_EXTENSIONS.some((extension) => filePath.endsWith(extension)),
    )
    const outputSet = new Set(outputFiles)

    await Promise.all(
        outputFiles.map(async (filePath) => {
            const source = await readFile(filePath, 'utf8')
            const fixed = appendJsExtensions(source, filePath, (specifier) =>
                outputSet.has(path.resolve(path.dirname(filePath), `${specifier}${JS_EXTENSION}`)),
            )

            if (fixed !== source) {
                await writeFile(filePath, fixed, 'utf8')
            }
        }),
    )

    return outputFiles
}
