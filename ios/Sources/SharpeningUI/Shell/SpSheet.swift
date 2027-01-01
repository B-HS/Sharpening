import SwiftUI

extension EnvironmentValues {
    /// Whether buttons stand at the end of a sheet, where they share its width.
    @Entry var spSheetFooter = false
}

#if os(iOS)
    private struct SpSheetFrame<Content: View, Footer: View>: View {
        let title: String
        let description: String?
        let closeLabel: String
        @ViewBuilder let content: () -> Content
        @ViewBuilder let footer: () -> Footer
        @State private var headHeight: CGFloat = 0
        @State private var contentHeight: CGFloat = 0
        @State private var footHeight: CGFloat = 0
        @Environment(\.dismiss) private var dismiss
        @Environment(\.dynamicTypeSize) private var textSize

        var body: some View {
            VStack(spacing: 0) {
                head.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headHeight = $0 }
                ScrollView { content().onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 } }
                    .scrollBounceBehavior(.basedOnSize)
                if Footer.self != EmptyView.self { foot.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { footHeight = $0 } }
            }
            .presentationDetents([.height(max(headHeight + contentHeight + footHeight, SpMetric.Size.itemRow))])
            .presentationDragIndicator(.visible)
            .modifier(SpSheetFace())
        }

        private var head: some View {
            VStack(spacing: 0) {
                HStack(alignment: .top, spacing: SpMetric.Space.fieldGap) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(title).spText(.lead, .semibold).foregroundStyle(.sp(.foreground)).accessibilityAddTraits(.isHeader)
                            .frame(minHeight: SpMetric.Size.sheetClose)
                        if let description { Text(description).spText(.note).foregroundStyle(.sp(.mutedForeground)) }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Button { dismiss() } label: {
                        Image(systemName: "xmark").font(.system(size: 14, weight: .medium)).foregroundStyle(.sp(.foreground))
                            .frame(width: SpMetric.Size.sheetClose, height: SpMetric.Size.sheetClose)
                            .background(.sp(.muted), in: .circle)
                            .spTouchArea(height: SpMetric.Size.sheetClose)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(closeLabel)
                }
                .padding(.leading, SpMetric.Space.sheetSide)
                .padding(.trailing, SpMetric.Space.sheetEnd)
                .padding(.top, 20)
                .padding(.bottom, SpMetric.Space.sheetEnd)
                if Content.self != EmptyView.self { SpHairline() }
            }
            .fixedSize(horizontal: false, vertical: true)
        }

        private var foot: some View {
            let layout = textSize.isAccessibilitySize ? AnyLayout(VStackLayout(spacing: SpMetric.Space.fieldGap)) : AnyLayout(HStackLayout(spacing: SpMetric.Space.fieldGap))
            return VStack(spacing: 0) {
                SpHairline()
                layout { footer() }
                    .environment(\.spSheetFooter, true)
                    .padding(.horizontal, SpMetric.Space.sheetSide)
                    .padding(.top, SpMetric.Space.sheetEnd)
                    .padding(.bottom, SpMetric.Space.controlGap)
            }
        }
    }

    private struct SpSheetFace: ViewModifier {
        func body(content: Content) -> some View {
            if #available(iOS 26.0, *) {
                content.presentationBackground(.sp(.popover))
            } else {
                content.presentationBackground(.sp(.popover)).presentationCornerRadius(SpMetric.Radius.sheet)
            }
        }
    }

    extension View {
        /// Asks or shows something in a sheet that is as high as what it holds. `footer` takes at most two buttons, the one that goes on at the end.
        public func spSheet<Content: View, Footer: View>(
            _ title: String, description: String? = nil, closeLabel: String, isPresented: Binding<Bool>,
            @ViewBuilder content: @escaping () -> Content, @ViewBuilder footer: @escaping () -> Footer
        ) -> some View {
            sheet(isPresented: isPresented) {
                SpSheetFrame(title: title, description: description, closeLabel: closeLabel, content: content, footer: footer)
            }
        }
    }
#endif
