import { expect, test } from '@playwright/test'
import { ROUTES, VIEWPORTS } from '../support/constants'
import { listFloatingTargets, openFloatingTarget } from '../support/floating-targets'
import { readFocusIndicators } from '../support/focus'
import { listModalTargets, openModalTarget } from '../support/modal-targets'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const SINGLE_FOCUS_LINE = 1

type FocusVerdicts = Awaited<ReturnType<typeof readFocusIndicators>>['verdicts']

const expectSingleFocusLine = (verdicts: FocusVerdicts) => {
    const describe = (verdict: FocusVerdicts[number]) => `${verdict.name} [${verdict.lines.join(', ')}]`

    expect(verdicts.length).toBeGreaterThan(0)
    expect({
        withoutRestStyle: verdicts.filter((verdict) => !verdict.hasRest).map(describe),
        framedWithOuterLine: verdicts.filter((verdict) => verdict.hasFrame && verdict.hasOuterLine).map(describe),
        withSeveralLines: verdicts.filter((verdict) => verdict.lines.length > SINGLE_FOCUS_LINE).map(describe),
        withoutIndicator: verdicts.filter((verdict) => !verdict.hasIndicator).map(describe),
    }).toEqual({ withoutRestStyle: [], framedWithOuterLine: [], withSeveralLines: [], withoutIndicator: [] })
}

for (const viewport of VIEWPORTS) {
    test.describe(`키보드 포커스 표시 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 에서 Tab 으로 닿는 모든 요소의 포커스 표시가 정확히 한 줄이고 테두리가 있는 요소는 바깥 outline 이나 링을 겹치지 않는다`, async ({
                page,
            }) => {
                await gotoStable(page, route.path)
                const { endStatus, verdicts } = await readFocusIndicators(page, null, false)

                expect(endStatus).toBe('wrapped')
                expectSingleFocusLine(verdicts)
            })
        }

        for (const target of listFloatingTargets(viewport).filter((candidate) => candidate.activation !== 'hover')) {
            test(`${target.path} ${target.title} 안에서 키보드로 닿는 요소의 포커스 표시가 정확히 한 줄이다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openFloatingTarget(page, target)

                expectSingleFocusLine((await readFocusIndicators(page, overlay, target.activation === 'keyboard')).verdicts)
            })
        }

        for (const target of listModalTargets(viewport)) {
            test(`${target.path} ${target.title} 안에서 키보드로 닿는 요소의 포커스 표시가 정확히 한 줄이다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)

                expectSingleFocusLine((await readFocusIndicators(page, overlay, true)).verdicts)
            })
        }
    })
}
