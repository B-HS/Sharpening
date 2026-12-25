'use client'

import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

const DEFAULT_LABELS: SharpeningLabels['dataTable'] = { emptyMessage: '표시할 데이터가 없습니다.' }

export type DataTableColumn<T> = {
    key: keyof T & string
    header: string
    /**
     * Column text alignment. `'right'` aligns the header and cells to the inline end (right in LTR, left in RTL) with tabular numerals.
     */
    align?: 'left' | 'right'
    isSortable?: boolean
    sortable?: boolean
    render?: (row: T) => ReactNode
}

export type DataTableProps<T extends { id: string }> = {
    columns: readonly DataTableColumn<T>[]
    data: readonly T[]
    emptyMessage?: string
    className?: string
}

const compareCellValues = (left: unknown, right: unknown) => {
    if (typeof left === 'number' && typeof right === 'number') {
        return left - right
    }

    return String(left ?? '').localeCompare(String(right ?? ''), 'ko', { numeric: true })
}

export const DataTable = <T extends { id: string }>({ columns, data, emptyMessage, className }: DataTableProps<T>) => {
    const [sortKey, setSortKey] = useState<(keyof T & string) | null>(null)
    const [isSortAscending, setIsSortAscending] = useState(true)
    const text = useLabels('dataTable', DEFAULT_LABELS, { emptyMessage })

    const sortedRows = sortKey
        ? [...data].toSorted((a, b) => {
              const delta = compareCellValues(a[sortKey], b[sortKey])
              return isSortAscending ? delta : -delta
          })
        : data

    const handleSort = (key: keyof T & string) => {
        if (sortKey === key) {
            setIsSortAscending((prev) => !prev)
            return
        }

        setSortKey(key)
        setIsSortAscending(true)
    }

    return (
        <div data-slot='data-table' className={cn('border-b border-border bg-card', className)}>
            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => {
                            const canSort = column.isSortable ?? column.sortable ?? false
                            const isActiveSort = sortKey === column.key
                            const ariaSortValue = isActiveSort ? (isSortAscending ? 'ascending' : 'descending') : 'none'

                            return (
                                <TableHead
                                    key={column.key}
                                    aria-sort={canSort ? ariaSortValue : undefined}
                                    className={cn(column.align === 'right' && 'text-end tabular-nums')}>
                                    {canSort ? (
                                        <button
                                            type='button'
                                            onClick={() => handleSort(column.key)}
                                            className={cn(
                                                'inline-flex items-center gap-1 text-2xs font-medium tracking-[0.025em] uppercase transition-colors hover:text-foreground',
                                                isActiveSort ? 'text-foreground' : 'text-muted-foreground',
                                            )}>
                                            <span>{column.header}</span>
                                            {isActiveSort ? (
                                                isSortAscending ? (
                                                    <ArrowUp className='size-3 text-signal' />
                                                ) : (
                                                    <ArrowDown className='size-3 text-signal' />
                                                )
                                            ) : (
                                                <ArrowUpDown className='size-3' />
                                            )}
                                        </button>
                                    ) : (
                                        column.header
                                    )}
                                </TableHead>
                            )
                        })}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sortedRows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className='py-8 text-center text-muted-foreground'>
                                {text.emptyMessage}
                            </TableCell>
                        </TableRow>
                    ) : (
                        sortedRows.map((row) => (
                            <TableRow key={row.id}>
                                {columns.map((column) => (
                                    <TableCell key={column.key} className={cn(column.align === 'right' && 'text-end tabular-nums')}>
                                        {column.render ? column.render(row) : String(row[column.key] ?? '')}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
