import SwiftUI
import Testing

@testable import SharpeningUI

private func luminance(_ paint: SpPaint, over ground: SpPaint) -> Double {
    func channel(_ front: Double, _ back: Double) -> Double {
        let value = front * paint.alpha + back * (1 - paint.alpha)
        return value <= 0.04045 ? value / 12.92 : pow((value + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * channel(paint.red, ground.red) + 0.7152 * channel(paint.green, ground.green) + 0.0722 * channel(paint.blue, ground.blue)
}

private func contrast(_ front: SpPaint, _ back: SpPaint) -> Double {
    let pair = [luminance(front, over: back), luminance(back, over: back)].sorted()
    return (pair[1] + 0.05) / (pair[0] + 0.05)
}

private let schemes: [(SpPalette, ColorScheme)] = SpPalette.allCases.flatMap { palette in [ColorScheme.light, .dark].map { (palette, $0) } }

@Suite("토큰")
struct TokenTests {
    @Test("모든 팔레트와 밝기가 모든 색을 가진다")
    func everyThemeHasEveryColor() {
        for table in [SpThemeTable.neutralDark, SpThemeTable.neutralLight, SpThemeTable.warmDark, SpThemeTable.warmLight] {
            #expect(table.count == SpColorToken.allCases.count)
        }
    }

    @Test("글자색은 놓이는 면 위에서 대비가 4.5 이상이다", arguments: schemes)
    func lettersAreReadable(palette: SpPalette, scheme: ColorScheme) {
        let pairs: [(SpColorToken, SpColorToken)] = [
            (.foreground, .background), (.foreground, .card), (.foreground, .popover), (.mutedForeground, .background), (.mutedForeground, .card),
            (.mutedForeground, .popover), (.sidebarForeground, .sidebar), (.primaryForeground, .primary),
        ]
        for (front, back) in pairs {
            #expect(contrast(palette.paint(front, in: scheme), palette.paint(back, in: scheme)) >= 4.5, "\(front) / \(back)")
        }
    }

    @Test("색은 화면 밝기를 따라 바뀐다")
    func colorsFollowTheScheme() {
        var light = EnvironmentValues()
        light.colorScheme = .light
        var dark = EnvironmentValues()
        dark.colorScheme = .dark
        #expect(SpColor(token: .background).resolve(in: light) != SpColor(token: .background).resolve(in: dark))
        #expect(SpColor(token: .border).faded(0.5).resolve(in: dark).opacity < SpColor(token: .border).resolve(in: dark).opacity)
    }
}

@Suite("치수")
struct MetricTests {
    @Test("누르는 것은 44 이상이거나 누르는 영역을 넓힐 수 있는 높이다")
    func touchedThingsAreLargeEnough() {
        let sizes = [
            SpMetric.Size.touch, SpMetric.Size.section, SpMetric.Size.menuRow, SpMetric.Size.navRow, SpMetric.Size.itemRow, SpMetric.Size.segment,
            SpMetric.Size.sheetAction, SpMetric.Size.floatingMain, SpMetric.Size.floatingItem, SpMetric.Size.toolbar,
        ]
        #expect(sizes.allSatisfy { $0 >= 44 })
        #expect(SpButtonSize.allCases.allSatisfy { $0.height >= 34 })
    }

    @Test("내용의 반경은 2 이하이고 떠 있는 것만 둥글다")
    func contentStaysSharp() {
        #expect([SpMetric.Radius.structure, SpMetric.Radius.control, SpMetric.Radius.thumb].allSatisfy { $0 <= 2 })
        #expect(SpMetric.Radius.sheet > SpMetric.Radius.box)
    }

    @Test("떠 있는 단추가 가리는 만큼 아래에 자리를 남긴다")
    func contentEndsAboveTheButton() {
        #expect(SpMetric.Space.floatingRoom >= SpMetric.Size.floatingMain + SpMetric.Space.floatingBottom)
    }

    @Test("단계가 커질수록 글자가 커지고 가장 작은 글자는 11이다")
    func textGrowsByStep() {
        let sizes = SpTextRole.allCases.map(\.size)
        #expect(sizes == sizes.sorted())
        #expect(sizes.first == 11)
    }

    @Test("굵기는 세 단계뿐이다")
    func thereAreThreeWeights() {
        #expect(SpTextWeight.allCases.map(\.weight) == [.regular, .medium, .semibold])
    }
}
