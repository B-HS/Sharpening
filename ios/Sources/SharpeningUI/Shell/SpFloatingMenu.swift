#if os(iOS)
    import SwiftUI

    struct SpFloatingCircle: View {
        let image: Image
        var size = SpMetric.Size.floatingItem
        var isStrong = false
        let action: () -> Void

        var body: some View {
            Button(action: action) {
                image.font(.system(size: size * 0.36, weight: .medium))
                    .foregroundStyle(.sp(isStrong ? .primaryForeground : .foreground))
                    .frame(width: size, height: size)
                    .contentShape(.circle)
            }
            .buttonStyle(.plain)
            .spFloatingFace(.circle, isStrong: isStrong)
        }
    }

    /// The button at the lower corner of a screen. One action runs at once, several open upward over the screen in the dark.
    public struct SpFloatingMenu: View {
        private let label: String
        private let closeLabel: String
        private let image: Image
        private let actions: [SpAction]
        @State private var isOpen = false
        @State private var chosen: SpAction?

        /// `actions` go from the top to the button, so that the most usual one is the last. `isInitiallyOpen` is for previews.
        public init(_ label: String, closeLabel: String, systemImage: String = "plus", isInitiallyOpen: Bool = false, actions: [SpAction]) {
            (self.label, self.closeLabel, self.actions) = (label, closeLabel, actions)
            image = Image(systemName: systemImage)
            _isOpen = State(initialValue: isInitiallyOpen)
        }

        public var body: some View {
            SpFloatingCircle(image: image, size: SpMetric.Size.floatingMain, isStrong: true) {
                if let only = actions.first, actions.count == 1 { only.handler() } else { show(true) }
            }
            .accessibilityLabel(actions.count == 1 ? actions[0].label : label)
            .fullScreenCover(isPresented: $isOpen, onDismiss: runChosen) {
                SpFloatingChoices(actions: actions, closeLabel: closeLabel) { action in
                    chosen = action
                    show(false)
                }
                .presentationBackground(.clear)
            }
        }

        private func show(_ isOpen: Bool) {
            var transaction = Transaction()
            transaction.disablesAnimations = true
            withTransaction(transaction) { self.isOpen = isOpen }
        }

        private func runChosen() {
            chosen?.handler()
            chosen = nil
        }
    }

    /// A floating button that says what it does, for an action that a picture alone does not explain.
    public struct SpFloatingButton: View {
        private let label: String
        private let image: Image
        private let action: () -> Void

        public init(_ label: String, systemImage: String, action: @escaping () -> Void) {
            (self.label, self.action) = (label, action)
            image = Image(systemName: systemImage)
        }

        public var body: some View {
            Button(action: action) {
                HStack(spacing: SpMetric.Space.controlGap) {
                    image.font(.system(size: 17, weight: .medium)).accessibilityHidden(true)
                    Text(label).spText(.label, .semibold)
                }
                .foregroundStyle(.sp(.primaryForeground))
                .padding(.horizontal, SpMetric.Space.side)
                .frame(minHeight: SpMetric.Size.floatingMain)
                .contentShape(.capsule)
            }
            .buttonStyle(.plain)
            .spFloatingFace(.capsule, isStrong: true)
        }
    }

    private struct SpFloatingChoices: View {
        let actions: [SpAction]
        let closeLabel: String
        let onEnd: (SpAction?) -> Void
        @State private var isShown = false
        @Environment(\.accessibilityReduceMotion) private var isStill

        var body: some View {
            ZStack(alignment: .bottomTrailing) {
                Rectangle().fill(.black.opacity(isShown ? SpMetric.Opacity.scrim : 0)).ignoresSafeArea()
                    .onTapGesture { onEnd(nil) }
                    .accessibilityHidden(true)
                VStack(alignment: .trailing, spacing: SpMetric.Space.floatingGap) {
                    ForEach(Array(actions.enumerated()), id: \.element.id) { index, action in
                        row(action)
                            .opacity(isShown ? 1 : 0)
                            .offset(y: isShown || isStill ? 0 : 24)
                            .animation(.snappy(duration: SpMetric.Motion.floating).delay(delay(of: index)), value: isShown)
                    }
                    SpFloatingCircle(image: Image(systemName: "xmark"), size: SpMetric.Size.floatingMain, isStrong: true) { onEnd(nil) }
                        .accessibilityLabel(closeLabel)
                }
                .padding(.horizontal, SpMetric.Space.floatingSide)
                .padding(.bottom, SpMetric.Space.floatingBottom)
            }
            .animation(.easeOut(duration: SpMetric.Motion.floating), value: isShown)
            .accessibilityAction(.escape) { onEnd(nil) }
            .onAppear { isShown = true }
        }

        private func row(_ action: SpAction) -> some View {
            HStack(spacing: SpMetric.Space.floatingGap) {
                Text(action.label).spText(.label, .semibold).foregroundStyle(.white).accessibilityHidden(true)
                SpFloatingCircle(image: action.image) { onEnd(action) }.accessibilityLabel(action.label)
            }
            .contentShape(.rect)
            .onTapGesture { onEnd(action) }
            .padding(.trailing, (SpMetric.Size.floatingMain - SpMetric.Size.floatingItem) / 2)
        }

        private func delay(of index: Int) -> Double { isStill ? 0 : Double(actions.count - 1 - index) * SpMetric.Motion.floatingStagger }
    }
#endif
