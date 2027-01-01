import SwiftUI

/// A switch at the end of its words, for a setting that holds at once.
public struct SpSwitchStyle: ToggleStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        let isOn = configuration.isOn
        let track = RoundedRectangle(cornerRadius: SpMetric.Radius.control)
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: SpMetric.Space.side) {
                configuration.label.frame(maxWidth: .infinity, alignment: .leading)
                track.fill(.sp(isOn ? .primary : .muted))
                    .overlay { track.strokeBorder(.sp(isOn ? .primary : .input)) }
                    .overlay(alignment: isOn ? .trailing : .leading) {
                        RoundedRectangle(cornerRadius: SpMetric.Radius.thumb).fill(.sp(isOn ? .primaryForeground : .mutedForeground))
                            .frame(width: SpMetric.Size.switchThumb, height: SpMetric.Size.switchThumb)
                            .padding((SpMetric.Size.switchHeight - SpMetric.Size.switchThumb) / 2)
                    }
                    .frame(width: SpMetric.Size.switchWidth, height: SpMetric.Size.switchHeight)
            }
            .frame(minHeight: SpMetric.Size.touch)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

/// A box before its words, for choosing several things or for what is done.
public struct SpCheckboxStyle: ToggleStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        let isOn = configuration.isOn
        let box = RoundedRectangle(cornerRadius: SpMetric.Radius.control)
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: SpMetric.Space.fieldGap) {
                box.fill(.sp(.primary).faded(isOn ? 1 : 0))
                    .overlay { box.strokeBorder(.sp(isOn ? .primary : .input)) }
                    .overlay {
                        Image(systemName: "checkmark").font(.system(size: 12, weight: .semibold)).foregroundStyle(.sp(.primaryForeground)).opacity(isOn ? 1 : 0)
                    }
                    .frame(width: SpMetric.Size.checkbox, height: SpMetric.Size.checkbox)
                configuration.label.spText(.label).foregroundStyle(.sp(.foreground))
            }
            .frame(minWidth: SpMetric.Size.touch, minHeight: SpMetric.Size.touch, alignment: .leading)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

extension ToggleStyle where Self == SpSwitchStyle {
    public static var spSwitch: SpSwitchStyle { SpSwitchStyle() }
}

extension ToggleStyle where Self == SpCheckboxStyle {
    public static var spCheckbox: SpCheckboxStyle { SpCheckboxStyle() }
}
