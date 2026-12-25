import { isValidElement, type FC, type ReactNode } from 'react'
import { CodeBlockCopy } from '../internal/code-block-copy.client'
import { renderHighlightedLine } from '../internal/code-highlight'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { VirtualScroll } from './virtual-scroll'

const extractPlainText = (node: ReactNode): string => {
    if (typeof node === 'string' || typeof node === 'number') {
        return String(node)
    }

    if (Array.isArray(node)) {
        return node.map((item) => extractPlainText(item)).join('')
    }

    if (isValidElement<{ children?: ReactNode }>(node)) {
        return extractPlainText(node.props.children)
    }

    return ''
}

export type CodeBlockProps = {
    code?: string
    children?: ReactNode
    language?: string
    filename?: string
    hasLineNumbers?: boolean
    showLineNumbers?: boolean
    isHighlighted?: boolean
    labels?: Partial<SharpeningLabels['codeBlock']>
    className?: string
}

export const CodeBlock: FC<CodeBlockProps> = ({
    code,
    children,
    language = 'ts',
    filename,
    hasLineNumbers,
    showLineNumbers = true,
    isHighlighted = true,
    labels,
    className,
}) => {
    const shouldShowLineNumbers = hasLineNumbers ?? showLineNumbers
    const resolvedText = typeof code === 'string' ? code : extractPlainText(children)
    const lines = resolvedText.trimEnd().split('\n')
    const hasCustomChildren = typeof code !== 'string' && children !== undefined

    return (
        <div data-slot='code-block' className={cn('isolate overflow-hidden rounded-none border border-border bg-sidebar text-foreground', className)}>
            <div className='flex h-8 items-center justify-between border-b border-border bg-card px-3'>
                <div className='flex min-w-0 items-center gap-2'>
                    <span className='font-mono text-3xs leading-none font-medium tracking-[0.12em] text-muted-foreground uppercase'>{language}</span>
                    {filename && <span className='truncate font-mono text-2xs leading-normal text-foreground'>{filename}</span>}
                </div>
                <CodeBlockCopy code={resolvedText} labels={labels} />
            </div>
            <div dir='ltr'>
                <VirtualScroll orientation='horizontal' enableDragSwipe={false} enableWheelHorizontal={false}>
                    <pre className='w-max min-w-full p-3 font-mono text-2xs leading-relaxed'>
                        {hasCustomChildren ? (
                            <code>{children}</code>
                        ) : (
                            <code>
                                {lines.map((line, index) => {
                                    const lineNumber = index + 1
                                    const fallbackLine = line.length > 0 ? line : ' '
                                    return (
                                        <div key={`line-${lineNumber}`} className='flex gap-3'>
                                            {shouldShowLineNumbers && (
                                                <span className='w-6 shrink-0 text-right text-muted-foreground/60 tabular-nums select-none'>
                                                    {lineNumber}
                                                </span>
                                            )}
                                            <span className='whitespace-pre'>
                                                {isHighlighted ? renderHighlightedLine(line, language) : fallbackLine}
                                            </span>
                                        </div>
                                    )
                                })}
                            </code>
                        )}
                    </pre>
                </VirtualScroll>
            </div>
        </div>
    )
}
