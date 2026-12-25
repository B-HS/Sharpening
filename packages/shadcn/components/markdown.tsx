import { Fragment, type FC, type ReactNode } from 'react'
import { Check, Hash } from 'lucide-react'
import { MARKDOWN_LABELS } from '../internal/markdown-labels'
import {
    extractMarkdownToc,
    parseMarkdownBlocks,
    parseMarkdownInline,
    type MarkdownCalloutTone,
    type MarkdownInlineNode,
} from '../internal/markdown-parser'
import { cn } from '../lib/cn'
import { formatLabel, resolveLabels, type SharpeningLabels } from '../lib/labels'
import { CodeBlock } from './code-block'
import { Kbd } from './kbd'
import { MediaImage } from './media-image'
import { Separator } from './separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

const HEADING_CLASS = {
    1: 'mt-6 border-b border-border pb-2 text-xl font-semibold tracking-tight text-foreground first:mt-0',
    2: 'mt-6 border-b border-border pb-1.5 text-lg font-semibold tracking-tight text-foreground first:mt-0',
    3: 'mt-5 text-base font-semibold tracking-tight text-foreground first:mt-0',
    4: 'mt-4 text-sm font-semibold text-foreground first:mt-0',
    5: 'mt-3 text-xs font-semibold text-foreground first:mt-0',
    6: 'mt-3 text-2xs font-semibold tracking-[0.04em] text-muted-foreground uppercase first:mt-0',
} as const

const CALLOUT_STYLE: Record<MarkdownCalloutTone, { label: string; borderClass: string }> = {
    note: { label: 'NOTE', borderClass: 'border-s-ring' },
    tip: { label: 'TIP', borderClass: 'border-s-success' },
    important: { label: 'IMPORTANT', borderClass: 'border-s-signal' },
    warning: { label: 'WARNING', borderClass: 'border-s-warning' },
    caution: { label: 'CAUTION', borderClass: 'border-s-destructive' },
}

const ALIGN_CLASS = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
} as const

const renderInlineNodes = (nodes: readonly MarkdownInlineNode[], keyPrefix: string): ReactNode =>
    nodes.map((node, index) => {
        const key = `${keyPrefix}-${index}`

        if (node.type === 'text') {
            return <Fragment key={key}>{node.value}</Fragment>
        }

        if (node.type === 'strong') {
            return (
                <strong key={key} className='font-semibold text-foreground'>
                    {renderInlineNodes(node.children, key)}
                </strong>
            )
        }

        if (node.type === 'em') {
            return (
                <em key={key} className='italic'>
                    {renderInlineNodes(node.children, key)}
                </em>
            )
        }

        if (node.type === 'del') {
            return (
                <del key={key} className='text-muted-foreground line-through'>
                    {renderInlineNodes(node.children, key)}
                </del>
            )
        }

        if (node.type === 'u') {
            return (
                <u key={key} className='underline decoration-border underline-offset-4'>
                    {renderInlineNodes(node.children, key)}
                </u>
            )
        }

        if (node.type === 'kbd') {
            return <Kbd key={key}>{node.value}</Kbd>
        }

        if (node.type === 'code') {
            return (
                <code
                    key={key}
                    className='rounded-[var(--sp-radius-control)] border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground'>
                    {node.value}
                </code>
            )
        }

        if (node.type === 'link') {
            return (
                <a
                    key={key}
                    href={node.href}
                    target={node.isExternal ? '_blank' : undefined}
                    rel={node.isExternal ? 'noopener noreferrer' : undefined}
                    className='text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'>
                    {node.label}
                </a>
            )
        }

        return (
            <MediaImage
                key={key}
                src={node.src}
                alt={node.alt}
                containerClassName='my-3 border border-border bg-sidebar'
                className='max-h-96 w-auto max-w-full object-contain'
            />
        )
    })

export { extractMarkdownToc }

export type MarkdownProps = {
    content: string
    hasHardBreaks?: boolean
    labels?: Partial<SharpeningLabels['markdown']>
    className?: string
}

export const Markdown: FC<MarkdownProps> = ({ content, hasHardBreaks = true, labels, className }) => {
    const text = resolveLabels(MARKDOWN_LABELS, labels)
    const blocks = parseMarkdownBlocks(content)

    return (
        <div data-slot='markdown' className={cn('sp-prose flex flex-col gap-3.5 text-sm leading-relaxed text-foreground', className)}>
            {blocks.map((block, blockIndex) => {
                const blockKey = `md-block-${blockIndex}`

                if (block.type === 'heading') {
                    const HeadingTag = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
                    return (
                        <HeadingTag key={blockKey} id={block.id} className={cn('group flex items-center gap-1.5', HEADING_CLASS[block.level])}>
                            <span>{renderInlineNodes(parseMarkdownInline(block.text), blockKey)}</span>
                            <a
                                href={`#${block.id}`}
                                aria-label={formatLabel(text.headingLink, { heading: block.text })}
                                className='inline-flex items-center text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100'>
                                <Hash className='size-3.5' />
                            </a>
                        </HeadingTag>
                    )
                }

                if (block.type === 'code') {
                    return <CodeBlock key={blockKey} code={block.code} language={block.language} filename={block.filename} />
                }

                if (block.type === 'hr') {
                    return <Separator key={blockKey} className='my-2' />
                }

                if (block.type === 'table') {
                    return (
                        <div key={blockKey} className='border border-border bg-card'>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        {block.headers.map((header, cellIndex) => (
                                            <TableHead
                                                key={`${blockKey}-th-${cellIndex}`}
                                                className={ALIGN_CLASS[block.alignments[cellIndex] ?? 'left']}>
                                                {renderInlineNodes(parseMarkdownInline(header), `${blockKey}-th-${cellIndex}`)}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {block.rows.map((row, rowIndex) => (
                                        <TableRow key={`${blockKey}-tr-${rowIndex}`}>
                                            {row.map((cell, cellIndex) => (
                                                <TableCell
                                                    key={`${blockKey}-td-${rowIndex}-${cellIndex}`}
                                                    className={ALIGN_CLASS[block.alignments[cellIndex] ?? 'left']}>
                                                    {renderInlineNodes(parseMarkdownInline(cell), `${blockKey}-td-${rowIndex}-${cellIndex}`)}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )
                }

                if (block.type === 'blockquote') {
                    const callout = block.tone ? CALLOUT_STYLE[block.tone] : null
                    return (
                        <blockquote
                            key={blockKey}
                            className={cn(
                                'flex flex-col gap-1 border border-border border-s-4 bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground',
                                callout ? callout.borderClass : 'border-s-border',
                            )}>
                            {callout && <span className='font-mono text-3xs font-semibold tracking-[0.1em] text-foreground'>{callout.label}</span>}
                            {block.lines.map((line, lineIndex) => (
                                <p key={`${blockKey}-q-${lineIndex}`} className='leading-relaxed'>
                                    {renderInlineNodes(parseMarkdownInline(line), `${blockKey}-q-${lineIndex}`)}
                                </p>
                            ))}
                        </blockquote>
                    )
                }

                if (block.type === 'list') {
                    const ListTag = block.isOrdered ? 'ol' : 'ul'
                    return (
                        <ListTag
                            key={blockKey}
                            className={cn('flex flex-col gap-1.5 ps-5 text-sm leading-relaxed', block.isOrdered ? 'list-decimal' : 'list-disc')}>
                            {block.items.map((item, itemIndex) => {
                                if (typeof item.isChecked === 'boolean') {
                                    return (
                                        <li key={`${blockKey}-li-${itemIndex}`} className='-ms-5 flex list-none items-center gap-2'>
                                            <span
                                                aria-hidden='true'
                                                className={cn(
                                                    'inline-flex size-4 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] border border-border',
                                                    item.isChecked ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
                                                )}>
                                                {item.isChecked && <Check className='size-3' />}
                                            </span>
                                            <span className={item.isChecked ? 'text-muted-foreground line-through' : undefined}>
                                                <span className='sr-only'>{`${item.isChecked ? text.checked : text.unchecked}: `}</span>
                                                {renderInlineNodes(parseMarkdownInline(item.text), `${blockKey}-li-${itemIndex}`)}
                                            </span>
                                        </li>
                                    )
                                }

                                return (
                                    <li key={`${blockKey}-li-${itemIndex}`}>
                                        {renderInlineNodes(parseMarkdownInline(item.text), `${blockKey}-li-${itemIndex}`)}
                                    </li>
                                )
                            })}
                        </ListTag>
                    )
                }

                return (
                    <p key={blockKey} className='text-sm leading-relaxed text-foreground'>
                        {block.lines.map((line, lineIndex) => (
                            <Fragment key={`${blockKey}-p-${lineIndex}`}>
                                {lineIndex > 0 && (hasHardBreaks ? <br /> : ' ')}
                                {renderInlineNodes(parseMarkdownInline(line), `${blockKey}-p-${lineIndex}`)}
                            </Fragment>
                        ))}
                    </p>
                )
            })}
        </div>
    )
}
