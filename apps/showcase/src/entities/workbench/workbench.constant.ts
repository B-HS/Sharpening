import type { WorkbenchAttachment } from '@entities/workbench/workbench.type'
import type { TraceSpan } from '@shared/ui/trace'

export const INITIAL_TRACE_SPANS: readonly TraceSpan[] = [
    { id: 'sp-1', name: 'agent.plan', service: 'orchestrator', startMs: 0, durationMs: 140, status: 'ok', depth: 0 },
    { id: 'sp-2', name: 'tokens.read', service: 'fs-mcp', startMs: 140, durationMs: 65, status: 'ok', depth: 1 },
    { id: 'sp-3', name: 'shadcn.verify', service: 'linter', startMs: 205, durationMs: 210, status: 'warn', depth: 1 },
    { id: 'sp-4', name: 'render.diff', service: 'preview', startMs: 415, durationMs: 95, status: 'ok', depth: 0 },
] as const

export const INITIAL_ATTACHMENTS: readonly WorkbenchAttachment[] = [
    { id: 'att-1', name: 'tokens.json', sizeLabel: '33 KB', mime: 'text/json' },
    { id: 'att-2', name: 'nextjs-shadcn.md', sizeLabel: '6 KB', mime: 'text/markdown' },
] as const

export const SAMPLE_INVARIANT_CODE = `export const sharpeningRule = {
    radiusStructure: '0px',
    radiusControl: '2px',
    maxWeight: 600,
    surfaceShadow: 'none',
} as const`
