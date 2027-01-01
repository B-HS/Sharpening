import SwiftUI

private struct SpFieldFrame: ViewModifier {
    let hasError: Bool
    @FocusState private var isFocused: Bool

    func body(content: Content) -> some View {
        content
            .textFieldStyle(.plain)
            .spText(.label)
            .foregroundStyle(.sp(.foreground))
            .focused($isFocused)
            .padding(.horizontal, SpMetric.Space.fieldGap)
            .frame(minHeight: SpMetric.Size.controlMd)
            .overlay {
                RoundedRectangle(cornerRadius: SpMetric.Radius.control).strokeBorder(.sp(hasError ? .destructive : isFocused ? .ring : .input))
            }
            .contentShape(.rect)
            .onTapGesture { isFocused = true }
    }
}

extension View {
    /// The frame of a text field: one line that changes its color, never its thickness.
    public func spField(hasError: Bool = false) -> some View { modifier(SpFieldFrame(hasError: hasError)) }
}

/// A few choices beside each other, of which one holds.
public struct SpSegments<Value: Hashable>: View {
    private let label: String
    private let options: [(value: Value, label: String)]
    @Binding private var value: Value

    public init(_ label: String, value: Binding<Value>, options: [(value: Value, label: String)]) {
        (self.label, self.options) = (label, options)
        _value = value
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: SpMetric.Radius.control)
        HStack(spacing: 0) {
            ForEach(options.indices, id: \.self) { index in
                let option = options[index]
                let isOn = option.value == value
                if index > 0 { SpHairline(isVertical: true) }
                Button { value = option.value } label: {
                    Text(option.label).spText(.note, .medium).lineLimit(1)
                        .foregroundStyle(.sp(isOn ? .background : .mutedForeground))
                        .padding(.horizontal, 4)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(.sp(.foreground).faded(isOn ? 1 : 0), ignoresSafeAreaEdges: [])
                        .contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(isOn ? .isSelected : [])
            }
        }
        .frame(height: SpMetric.Size.segment)
        .background(.sp(.card), ignoresSafeAreaEdges: [])
        .clipShape(shape)
        .overlay { shape.strokeBorder(.sp(.border)) }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}
