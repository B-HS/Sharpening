import SwiftUI

/// How much a button calls for.
public enum SpButtonLook: CaseIterable, Sendable { case strong, outline, secondary, ghost, destructive, signal }

/// How high a button is. `md` stands beside fields.
public enum SpButtonSize: CaseIterable, Sendable {
    case xs, sm, md, lg

    var height: CGFloat {
        switch self {
        case .xs: SpMetric.Size.controlXs
        case .sm: SpMetric.Size.controlSm
        case .md: SpMetric.Size.controlMd
        case .lg: SpMetric.Size.controlLg
        }
    }
}

extension SpButtonLook {
    var fill: SpColor {
        switch self {
        case .strong: .sp(.primary)
        case .outline, .ghost: .sp(.background).faded(0)
        case .secondary: .sp(.secondary)
        case .destructive: .sp(.destructive).faded(0.15)
        case .signal: .sp(.signal)
        }
    }

    var ink: SpColor {
        switch self {
        case .strong: .sp(.primaryForeground)
        case .outline, .ghost: .sp(.foreground)
        case .secondary: .sp(.secondaryForeground)
        case .destructive: .sp(.destructive)
        case .signal: .sp(.signalForeground)
        }
    }

    var frame: SpColor {
        switch self {
        case .outline: .sp(.border)
        case .destructive: .sp(.destructive).faded(0.35)
        default: .sp(.border).faded(0)
        }
    }
}

/// A button of the content. In the footer of a sheet it becomes as wide as it can and round, as the sheet itself is.
public struct SpButtonStyle: ButtonStyle {
    private let look: SpButtonLook
    private let size: SpButtonSize
    private let isWide: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.spSheetFooter) private var isInFooter

    public init(_ look: SpButtonLook = .strong, size: SpButtonSize = .md, isWide: Bool = false) {
        (self.look, self.size, self.isWide) = (look, size, isWide)
    }

    public func makeBody(configuration: Configuration) -> some View {
        let height = isInFooter ? SpMetric.Size.sheetAction : size.height
        let isSmall = !isInFooter && (size == .xs || size == .sm)
        let face = isInFooter && (look == .outline || look == .ghost) ? .sp(.muted) : look.fill
        let shape = RoundedRectangle(cornerRadius: isInFooter ? height / 2 : SpMetric.Radius.control)
        configuration.label
            .spText(isSmall ? .note : .label, isInFooter ? .semibold : .medium)
            .lineLimit(1)
            .foregroundStyle(look.ink)
            .padding(.horizontal, isSmall ? 10 : 14)
            .frame(maxWidth: isWide || isInFooter ? .infinity : nil, minHeight: height)
            .background(face, in: shape)
            .overlay { shape.strokeBorder(look.frame.faded(isInFooter ? 0 : 1)) }
            .spTouchArea(height: height)
            .opacity(isEnabled ? configuration.isPressed ? SpMetric.Opacity.pressed : 1 : SpMetric.Opacity.disabled)
    }
}

extension ButtonStyle where Self == SpButtonStyle {
    public static func sp(_ look: SpButtonLook = .strong, size: SpButtonSize = .md, isWide: Bool = false) -> SpButtonStyle {
        SpButtonStyle(look, size: size, isWide: isWide)
    }
}
