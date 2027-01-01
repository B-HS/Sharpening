# SharpeningUI

The SwiftUI package of the [Sharpening](https://github.com/B-HS/Sharpening) design system for iPhone apps. It contains the colors of the other packages, measures made for a finger, the shell of a screen (navigation, floating button, sheet), and a small set of controls. It is the code side of the iOS design rules, which cover more than the package does.

## Requirements

- iOS 18 or later. Xcode 26 or later to build, because the floating controls use Liquid Glass where it exists.
- On macOS 15 or later the tokens and controls build as well. The shell is for iOS only.

## Installation

Clone the repository and add this directory to your project as a local package. It cannot be added by URL, and it is not published to npm.

```swift
.package(path: "../Sharpening/ios")
```

## Usage

```swift
import SharpeningUI
import SwiftUI

struct NotesScreen: View {
    var body: some View {
        ScrollView { SpItemRow("Weekly meeting", note: "Next one on Thursday", value: "10:18") }
            .spScreen("All notes", note: "1 note") {
                Button("Sort", systemImage: "slider.horizontal.3") {}
            } actions: {
                SpFloatingMenu("Create", closeLabel: "Close", actions: [SpAction("new", label: "New note", systemImage: "square.and.pencil") {}])
            }
    }
}
```

## Documentation

The following documents are in Korean.

- [Design rules for iPhone screens](https://github.com/B-HS/Sharpening/blob/main/docs/ios/RULES.md)
- [Kinds of screens](https://github.com/B-HS/Sharpening/blob/main/docs/ios/SCREENS.md)
- [Setup and API](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/ios-swiftui.md)

## License

MIT
