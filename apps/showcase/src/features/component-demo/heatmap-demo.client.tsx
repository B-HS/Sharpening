'use client'

import { type FC, useState } from 'react'
import { Heatmap, type HeatmapCell } from '@shared/ui/heatmap'

const ROWS = ['10ms', '25ms', '50ms', '100ms', '250ms', '500ms']
const COLUMNS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`)
const CELLS: readonly HeatmapCell[] = COLUMNS.flatMap((_, column) =>
    ROWS.flatMap((_row, row) => {
        const center = column > 8 && column < 19 ? 3 : 1.5
        const value = Math.round(120 * Math.exp(-((row - center) ** 2)))
        return value > 0 ? [{ column, row, value }] : []
    }),
)

export const HeatmapDemo: FC = () => {
    const [selected, setSelected] = useState<HeatmapCell | null>(null)

    return (
        <div className='flex max-w-3xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>
                시간별 응답 시간의 분포
                {selected === null ? ' · 칸을 눌러 고릅니다' : ` · ${COLUMNS[selected.column]} ${ROWS[selected.row]} ${selected.value}건`}
            </p>
            <div className='min-w-0 border border-border bg-card py-2'>
                <Heatmap columns={COLUMNS} rows={ROWS} cells={CELLS} ariaLabel='시간별 응답 시간의 분포' onCellSelect={setSelected} />
            </div>
        </div>
    )
}
