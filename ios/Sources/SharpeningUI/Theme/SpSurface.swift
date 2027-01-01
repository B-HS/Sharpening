import SwiftUI

/// The only line there is: one point, between everything.
public struct SpHairline: View {
    private let isVertical: Bool

    public init(isVertical: Bool = false) { self.isVertical = isVertical }

    public var body: some View {
        Rectangle().fill(.sp(.border))
            .frame(width: isVertical ? SpMetric.Size.line : nil, height: isVertical ? nil : SpMetric.Size.line)
            .accessibilityHidden(true)
    }
}

extension View {
    /// The material of the system for what floats over a screen. Before iOS 26 it is a plain face with a shadow.
    @ViewBuilder public func spFloatingFace(_ shape: some InsettableShape, isStrong: Bool = false) -> some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            modifier(SpGlassFace(shape: shape, isStrong: isStrong))
        } else {
            background(.sp(isStrong ? .primary : .popover), in: shape)
                .overlay { shape.strokeBorder(.sp(.border).faded(isStrong ? 0 : 1)) }
                .shadow(color: .black.opacity(0.2), radius: 8, y: 3)
        }
    }

    /// Lets a finger press a small control in an area of 44 points.
    func spTouchArea(height: CGFloat) -> some View {
        contentShape(.rect.inset(by: min(0, (height - SpMetric.Size.touch) / 2)))
    }
}

@available(iOS 26.0, macOS 26.0, *)
private struct SpGlassFace<Face: InsettableShape>: ViewModifier {
    let shape: Face
    let isStrong: Bool
    @Environment(\.self) private var environment

    func body(content: Content) -> some View {
        let tint = Color(SpColor(token: .primary).resolve(in: environment))
        content.glassEffect(isStrong ? .regular.tint(tint).interactive() : .regular.interactive(), in: shape)
    }
}
