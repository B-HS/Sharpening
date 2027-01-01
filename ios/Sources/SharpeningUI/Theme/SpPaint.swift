import SwiftUI

/// A color in sRGB, from 0 to 1.
public struct SpPaint: Hashable, Sendable {
    public let red: Double
    public let green: Double
    public let blue: Double
    public let alpha: Double

    public init(_ hex: UInt32, _ alpha: Double = 1) {
        red = Double(hex >> 16 & 0xFF) / 255
        green = Double(hex >> 8 & 0xFF) / 255
        blue = Double(hex & 0xFF) / 255
        self.alpha = alpha
    }
}

/// Which set of surfaces is used. Light and dark follow the color scheme of the system.
public enum SpPalette: String, CaseIterable, Sendable {
    case neutral, warm

    func paint(_ token: SpColorToken, in scheme: ColorScheme) -> SpPaint {
        let table =
            switch (self, scheme) {
            case (.neutral, .light): SpThemeTable.neutralLight
            case (.neutral, _): SpThemeTable.neutralDark
            case (.warm, .light): SpThemeTable.warmLight
            case (.warm, _): SpThemeTable.warmDark
            }
        return table[token] ?? SpPaint(0, 0)
    }
}

/// A color of Sharpening that follows the palette and the color scheme around it.
public struct SpColor: ShapeStyle, Hashable, Sendable {
    let token: SpColorToken
    var share = 1.0

    /// The same color, of which only a part covers what is behind it.
    public func faded(_ share: Double) -> SpColor { SpColor(token: token, share: self.share * share) }

    public func resolve(in environment: EnvironmentValues) -> Color.Resolved {
        let paint = environment.spPalette.paint(token, in: environment.colorScheme)
        return Color.Resolved(
            colorSpace: .sRGB, red: Float(paint.red), green: Float(paint.green), blue: Float(paint.blue), opacity: Float(paint.alpha * share))
    }
}

extension ShapeStyle where Self == SpColor {
    /// `.foregroundStyle(.sp(.mutedForeground))`
    public static func sp(_ token: SpColorToken) -> SpColor { SpColor(token: token) }
}

extension EnvironmentValues {
    @Entry public var spPalette = SpPalette.neutral
}

#if os(iOS)
    extension SpPalette {
        func platformColor(_ token: SpColorToken) -> UIColor {
            UIColor { traits in
                let paint = paint(token, in: traits.userInterfaceStyle == .light ? .light : .dark)
                return UIColor(red: paint.red, green: paint.green, blue: paint.blue, alpha: paint.alpha)
            }
        }
    }
#endif
