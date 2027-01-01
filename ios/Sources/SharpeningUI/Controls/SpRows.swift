import SwiftUI

/// The name of a part of a list, with how many there are.
public struct SpSectionBar: View {
    private let title: String
    private let count: Int?

    public init(_ title: String, count: Int? = nil) { (self.title, self.count) = (title, count) }

    public var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: SpMetric.Space.controlGap) {
                Text(title).spText(.label, .semibold).foregroundStyle(.sp(.foreground))
                if let count { Text(count, format: .number).spText(.note, isMono: true).foregroundStyle(.sp(.mutedForeground)) }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, SpMetric.Space.side)
            .frame(minHeight: SpMetric.Size.section - SpMetric.Size.line)
            SpHairline()
        }
        .background(.sp(.card), ignoresSafeAreaEdges: [])
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }
}

/// A row of a list in full width: what it is, what is in it, and one value at the end.
public struct SpItemRow<Leading: View>: View {
    private let title: String
    private let note: String?
    private let value: String?
    private let leading: Leading

    public init(_ title: String, note: String? = nil, value: String? = nil, @ViewBuilder leading: () -> Leading = { EmptyView() }) {
        (self.title, self.note, self.value) = (title, note, value)
        self.leading = leading()
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: SpMetric.Space.fieldGap) {
                leading
                VStack(alignment: .leading, spacing: 4) {
                    HStack(alignment: .firstTextBaseline, spacing: SpMetric.Space.controlGap) {
                        Text(title).spText(.label, .medium).foregroundStyle(.sp(.foreground)).frame(maxWidth: .infinity, alignment: .leading)
                        if let value { Text(value).spText(.note, isMono: true).foregroundStyle(.sp(.mutedForeground)) }
                    }
                    if let note { Text(note).spText(.note).foregroundStyle(.sp(.mutedForeground)) }
                }
                .lineLimit(1)
            }
            .padding(.horizontal, SpMetric.Space.side)
            .padding(.vertical, SpMetric.Space.controlGap)
            .frame(minHeight: SpMetric.Size.itemRow - SpMetric.Size.line)
            SpHairline()
        }
        .background(.sp(.card), ignoresSafeAreaEdges: [])
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

/// A row that leads somewhere, as on the first screen.
public struct SpNavRow: View {
    private let title: String
    private let image: Image
    private let count: Int?
    @ScaledMetric(relativeTo: .callout) private var imageWidth: CGFloat = 24

    public init(_ title: String, systemImage: String, count: Int? = nil) {
        (self.title, self.count) = (title, count)
        image = Image(systemName: systemImage)
    }

    public var body: some View {
        HStack(spacing: SpMetric.Space.floatingGap) {
            image.spText(.label).frame(width: imageWidth).accessibilityHidden(true)
            Text(title).spText(.label).frame(maxWidth: .infinity, alignment: .leading)
            if let count { Text(count, format: .number).spText(.note, isMono: true).foregroundStyle(.sp(.mutedForeground)) }
        }
        .foregroundStyle(.sp(.sidebarForeground))
        .padding(.horizontal, SpMetric.Space.side)
        .frame(minHeight: SpMetric.Size.navRow)
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

/// A setting. What is switched or pressed stands at the end of its words, what is written or chosen stands under its name.
public struct SpSettingRow<Control: View>: View {
    private let title: String
    private let hint: String?
    private let isInline: Bool
    private let control: Control
    @Environment(\.dynamicTypeSize) private var textSize

    public init(_ title: String, hint: String? = nil, isInline: Bool = false, @ViewBuilder control: () -> Control) {
        (self.title, self.hint, self.isInline) = (title, hint, isInline)
        self.control = control()
    }

    public var body: some View {
        VStack(spacing: 0) {
            Group {
                if isInline, !textSize.isAccessibilitySize {
                    HStack(spacing: SpMetric.Space.side) {
                        VStack(alignment: .leading, spacing: 2) { words }.frame(maxWidth: .infinity, alignment: .leading)
                        control
                    }
                } else {
                    VStack(alignment: .leading, spacing: SpMetric.Space.fieldGap) {
                        name
                        control
                        help
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .padding(.horizontal, SpMetric.Space.side)
            .padding(.vertical, 12)
            SpHairline()
        }
        .background(.sp(.card), ignoresSafeAreaEdges: [])
    }

    @ViewBuilder private var words: some View {
        name
        help
    }

    private var name: some View { Text(title).spText(.label, .medium).foregroundStyle(.sp(.foreground)) }

    @ViewBuilder private var help: some View { if let hint { Text(hint).spText(.note).foregroundStyle(.sp(.mutedForeground)) } }
}

/// A setting that is on or off. The whole row can be pressed.
public struct SpSettingToggle: View {
    private let title: String
    private let hint: String?
    @Binding private var isOn: Bool

    public init(_ title: String, hint: String? = nil, isOn: Binding<Bool>) {
        (self.title, self.hint) = (title, hint)
        _isOn = isOn
    }

    public var body: some View {
        VStack(spacing: 0) {
            Toggle(isOn: $isOn) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).spText(.label, .medium).foregroundStyle(.sp(.foreground))
                    if let hint { Text(hint).spText(.note).foregroundStyle(.sp(.mutedForeground)) }
                }
                .multilineTextAlignment(.leading)
            }
            .toggleStyle(.spSwitch)
            .padding(.horizontal, SpMetric.Space.side)
            .padding(.vertical, 12)
            SpHairline()
        }
        .background(.sp(.card), ignoresSafeAreaEdges: [])
    }
}
