import SwiftUI

/// Something that a screen can begin.
public struct SpAction: Identifiable {
    public let id: String
    let label: String
    let image: Image
    let handler: @MainActor () -> Void

    public init(_ id: String, label: String, image: Image, handler: @escaping @MainActor () -> Void) {
        (self.id, self.label, self.image, self.handler) = (id, label, image, handler)
    }

    public init(_ id: String, label: String, systemImage: String, handler: @escaping @MainActor () -> Void) {
        self.init(id, label: label, image: Image(systemName: systemImage), handler: handler)
    }
}
