// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SharpeningUI",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [.library(name: "SharpeningUI", targets: ["SharpeningUI"])],
    targets: [
        .target(name: "SharpeningUI"),
        .testTarget(name: "SharpeningUITests", dependencies: ["SharpeningUI"]),
    ]
)
