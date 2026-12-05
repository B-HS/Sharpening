import Link from 'next/link'
import type { FC } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { CodeBlock } from '@shared/ui/code-block'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const IMPORT_LINE_MAX_LENGTH = 96
const IMPORT_INDENT = '    '
const REGISTRY_ADD_COMMAND = 'bunx shadcn@latest add'
const REGISTRY_NOTE =
    '레지스트리 방식은 소비 프로젝트 `components.json`의 `registries`에 `@sharpening` 네임스페이스를 등록한 뒤 실행합니다. 함께 설치되는 컴포넌트와 내부 모듈은 CLI가 같이 받고, 테마는 `@sharpening/theme` 아이템으로 한 번만 추가합니다.'
const DEPENDENCY_ROW_CLASS = 'flex flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0'
const DEPENDENCY_EMPTY_CLASS = 'text-xs text-muted-foreground'

const formatImportStatement = (keyword: string, names: readonly string[], importPath: string) => {
    const singleLine = `${keyword} { ${names.join(', ')} } from '${importPath}'`

    if (singleLine.length <= IMPORT_LINE_MAX_LENGTH) {
        return singleLine
    }

    return [`${keyword} {`, ...names.map((name) => `${IMPORT_INDENT}${name},`), `} from '${importPath}'`].join('\n')
}

type ComponentDocInstallProps = {
    doc: ComponentDoc
}

export const ComponentDocInstall: FC<ComponentDocInstallProps> = ({ doc }) => {
    const valueExportNames = doc.exports.filter((entry) => entry.kind !== 'type').map((entry) => entry.name)
    const typeExportNames = doc.exports.filter((entry) => entry.kind === 'type').map((entry) => entry.name)
    const importSnippet = [
        ...(valueExportNames.length > 0 ? [formatImportStatement('import', valueExportNames, doc.importPath)] : []),
        ...(typeExportNames.length > 0 ? [formatImportStatement('import type', typeExportNames, doc.importPath)] : []),
    ].join('\n')
    const registryDependencies = doc.dependencies.registry.map((slug) => ({
        slug,
        name: COMPONENT_DOCS.find((candidate) => candidate.slug === slug)?.name ?? slug,
    }))

    return (
        <ComponentDocSection section='installation' className='xl:col-span-4 4xl:col-span-3'>
            <CodeBlock
                code={importSnippet}
                language='tsx'
                filename='패키지 방식 · import'
                hasLineNumbers={false}
                className='shrink-0 border-0 border-b border-border'
            />
            <CodeBlock
                code={`${REGISTRY_ADD_COMMAND} ${doc.registryItemName}`}
                language='bash'
                filename='레지스트리 방식 · shadcn CLI'
                hasLineNumbers={false}
                className='shrink-0 border-0 border-b border-border'
            />
            <dl data-slot='component-doc-dependencies' className='flex flex-col'>
                <div className={DEPENDENCY_ROW_CLASS}>
                    <dt className='sp-micro-label'>npm 의존성</dt>
                    <dd className='flex flex-wrap gap-1.5'>
                        {doc.dependencies.npm.length === 0 && <span className={DEPENDENCY_EMPTY_CLASS}>추가 npm 의존성이 없습니다.</span>}
                        {doc.dependencies.npm.map((name) => (
                            <Badge key={name} variant='outline' className='font-mono'>
                                {name}
                            </Badge>
                        ))}
                    </dd>
                </div>
                <div className={DEPENDENCY_ROW_CLASS}>
                    <dt className='sp-micro-label'>함께 설치되는 컴포넌트</dt>
                    <dd className='flex flex-wrap gap-1.5'>
                        {registryDependencies.length === 0 && <span className={DEPENDENCY_EMPTY_CLASS}>다른 컴포넌트에 의존하지 않습니다.</span>}
                        {registryDependencies.map((dependency) => (
                            <Button key={dependency.slug} asChild variant='outline' size='xs'>
                                <Link href={`/components/${dependency.slug}`}>{dependency.name}</Link>
                            </Button>
                        ))}
                    </dd>
                </div>
                <div className={DEPENDENCY_ROW_CLASS}>
                    <dt className='sp-micro-label'>내부 모듈</dt>
                    <dd className='flex flex-wrap gap-1.5'>
                        {doc.dependencies.internal.length === 0 && <span className={DEPENDENCY_EMPTY_CLASS}>내부 모듈을 쓰지 않습니다.</span>}
                        {doc.dependencies.internal.map((name) => (
                            <Badge key={name} variant='secondary' className='font-mono'>
                                {name}
                            </Badge>
                        ))}
                    </dd>
                </div>
            </dl>
            <p className='mt-auto border-t border-border px-4 py-3 text-2xs leading-relaxed text-muted-foreground'>
                <ComponentDocRichText text={REGISTRY_NOTE} />
            </p>
        </ComponentDocSection>
    )
}
