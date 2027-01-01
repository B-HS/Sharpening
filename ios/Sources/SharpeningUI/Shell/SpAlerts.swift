#if os(iOS)
    import UIKit

    /// The alerts of the system, which ask for a decision. They take no colors from the views around them.
    @MainActor public enum SpAlerts {
        /// Draws what goes on in the primary color instead of blue. Call it once when the app starts.
        public static func useTint(_ palette: SpPalette = .neutral) {
            UIView.appearance(whenContainedInInstancesOf: [UIAlertController.self]).tintColor = palette.platformColor(.primary)
        }
    }
#endif
