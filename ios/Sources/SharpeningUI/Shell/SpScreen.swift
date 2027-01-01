#if os(iOS)
    import SwiftUI

    private struct SpScreenFrame<End: View, Actions: View>: ViewModifier {
        let title: String
        let note: String?
        @ViewBuilder let end: () -> End
        @ViewBuilder let actions: () -> Actions
        @State private var isWriting = false

        func body(content: Content) -> some View {
            content
                .navigationTitle(title)
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .principal) { heading }
                    if End.self != EmptyView.self { ToolbarItemGroup(placement: .topBarTrailing, content: end) }
                }
                .safeAreaInset(edge: .bottom, alignment: .trailing, spacing: 0) {
                    if Actions.self != EmptyView.self, !isWriting {
                        HStack(spacing: SpMetric.Space.floatingRowGap, content: actions)
                            .padding(.horizontal, SpMetric.Space.floatingSide)
                            .padding(.bottom, SpMetric.Space.floatingBottom)
                    }
                }
                .background { Rectangle().fill(.sp(.background)).ignoresSafeArea() }
                .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in isWriting = true }
                .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in isWriting = false }
        }

        private var heading: some View {
            VStack(spacing: 1) {
                Text(title).spText(.label, .semibold).foregroundStyle(.sp(.foreground)).accessibilityAddTraits(.isHeader)
                if let note { Text(note).spText(.meta).foregroundStyle(.sp(.mutedForeground)) }
            }
            .lineLimit(1)
            .dynamicTypeSize(...DynamicTypeSize.xxLarge)
        }
    }

    extension View {
        /// Puts a screen into the navigation of the system. Its name stands in the middle, tools stand at the end, and what it begins floats at the lower corner.
        public func spScreen<End: View, Actions: View>(
            _ title: String, note: String? = nil, @ViewBuilder end: @escaping () -> End, @ViewBuilder actions: @escaping () -> Actions
        ) -> some View {
            modifier(SpScreenFrame(title: title, note: note, end: end, actions: actions))
        }

        public func spScreen<End: View>(_ title: String, note: String? = nil, @ViewBuilder end: @escaping () -> End) -> some View {
            modifier(SpScreenFrame(title: title, note: note, end: end, actions: { EmptyView() }))
        }

        public func spScreen(_ title: String, note: String? = nil) -> some View {
            modifier(SpScreenFrame(title: title, note: note, end: { EmptyView() }, actions: { EmptyView() }))
        }
    }
#endif
