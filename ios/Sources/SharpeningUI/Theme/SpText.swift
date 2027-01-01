import SwiftUI

/// The three weights of Sharpening. Nothing is heavier than 600.
public enum SpTextWeight: CaseIterable, Sendable {
    case regular, medium, semibold

    var weight: Font.Weight {
        switch self {
        case .regular: .regular
        case .medium: .medium
        case .semibold: .semibold
        }
    }
}

/// The names of fonts that the app brings along. Without them the fonts of the system are used.
public struct SpFontFamily: Hashable, Sendable {
    public static let system = SpFontFamily()

    var names: [SpTextWeight: String] = [:]
    var mono: String?

    init() {}

    public init(regular: String, medium: String, semibold: String, mono: String? = nil) {
        names = [.regular: regular, .medium: medium, .semibold: semibold]
        self.mono = mono
    }

    func font(_ size: CGFloat, _ weight: SpTextWeight, isMono: Bool) -> Font {
        if isMono { return mono.map { .custom($0, fixedSize: size) } ?? .system(size: size, weight: weight.weight, design: .monospaced) }
        return names[weight].map { .custom($0, fixedSize: size) } ?? .system(size: size, weight: weight.weight)
    }
}

extension EnvironmentValues {
    @Entry public var spFontFamily = SpFontFamily.system
}

private struct SpTextLook: ViewModifier {
    let role: SpTextRole
    let weight: SpTextWeight
    let isMono: Bool
    @ScaledMetric private var size: CGFloat
    @Environment(\.spFontFamily) private var family

    init(role: SpTextRole, weight: SpTextWeight, isMono: Bool) {
        (self.role, self.weight, self.isMono) = (role, weight, isMono)
        _size = ScaledMetric(wrappedValue: role.size, relativeTo: role.textStyle)
    }

    func body(content: Content) -> some View {
        content.font(family.font(size, weight, isMono: isMono)).monospacedDigit().lineSpacing(size * (role.lineHeight - 1.2))
    }
}

extension View {
    /// Letters of the design system, which grow with the text size of the system.
    public func spText(_ role: SpTextRole, _ weight: SpTextWeight = .regular, isMono: Bool = false) -> some View {
        modifier(SpTextLook(role: role, weight: weight, isMono: isMono))
    }
}
