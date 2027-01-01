# iOS / SwiftUI 어댑터 가이드

iPhone 앱을 SwiftUI 로 만들 때 씁니다. 규칙의 정본은 `docs/ios/RULES.md`, 화면 종류는 `docs/ios/SCREENS.md`이고, 이 문서는 Swift 패키지 `ios`(`SharpeningUI`)의 설치와 API 입니다. 패키지는 규칙을 코드로 옮긴 최소한이라서 컴포넌트를 모두 갖추는 것을 목표로 하지 않습니다. 없는 것은 `SpMetric` · `.sp(...)` · `spText`로 규칙에 맞게 만듭니다.

## 1. 설치

- 대상: iOS 18 이상(빌드는 iOS 26 SDK 이상, Xcode 26 이상). macOS 15 는 토큰과 컨트롤, 시험만 지원하고 뼈대(`spScreen`, `SpFloatingMenu`, `spSheet`)는 iOS 전용입니다.
- 이 저장소를 내려받은 폴더를 Xcode 의 로컬 패키지로 더합니다(File > Add Package Dependencies > Add Local, `ios`). `Package.swift`에서는 아래처럼 씁니다.

```swift
.package(path: "../Sharpening/ios")
```

- 저장소 주소로는 더할 수 없습니다. Swift Package Manager 는 루트의 `Package.swift`만 읽는데, 이 저장소는 기준 이미지 때문에 이력이 커서 앱마다 전부 내려받게 하지 않으려고 루트에 두지 않았습니다.
- npm 으로 게시하지 않습니다.

## 2. 시작하기

```swift
import SharpeningUI
import SwiftUI

struct NotesScreen: View {
    let notes: [Note]
    @State private var isAsking = false

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                SpSectionBar("오늘", count: notes.count)
                ForEach(notes) { SpItemRow($0.title, note: $0.preview, value: $0.time) }
            }
        }
        .spScreen("모든 메모", note: "메모 \(notes.count)개") {
            Button("정렬", systemImage: "slider.horizontal.3") {}
            Menu("더 보기", systemImage: "ellipsis") {
                Button("모두 지우기", systemImage: "trash", role: .destructive) { isAsking = true }
            }
        } actions: {
            SpFloatingMenu("새로 만들기", closeLabel: "닫기", systemImage: "square.and.pencil", actions: [
                SpAction("record", label: "녹음", systemImage: "mic") {},
                SpAction("new", label: "새 메모", systemImage: "square.and.pencil") {},
            ])
        }
        .alert("메모 모두 지우기", isPresented: $isAsking) {
            Button("지우기", role: .destructive) {}
            Button("취소", role: .cancel) {}
        } message: {
            Text("휴지통에서 30일 동안 되돌릴 수 있습니다.")
        }
    }
}
```

팔레트와 글꼴은 앱의 맨 위에서 한 번 정합니다. 밝기는 시스템을 따릅니다. 알림창은 환경값을 받지 않으므로 앱이 시작할 때 `SpAlerts.useTint(.warm)`처럼 따로 정합니다.

```swift
ContentView()
    .environment(\.spPalette, .warm)
    .environment(\.spFontFamily, SpFontFamily(regular: "Pretendard-Regular", medium: "Pretendard-Medium", semibold: "Pretendard-SemiBold", mono: "JetBrainsMono-Regular"))
```

## 3. API

### 3.1 토큰

| 이름                                 | 무엇                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------- |
| `.sp(_:)`, `.faded(_:)`              | 의미 색(`SpColorToken`). `ShapeStyle`이라 `fill` · `background`에 바로 씀 |
| `.spText(_:_:isMono:)`               | 글자 단계와 굵기. 시스템 글자 크기를 따르고 숫자는 고정폭                 |
| `SpMetric.Size` · `Space` · `Radius` | 치수. `Motion` · `Opacity` · `Limit`도 같은 곳                            |
| `\.spPalette`, `\.spFontFamily`      | 팔레트와 앱이 가져온 글꼴의 이름                                          |

### 3.2 뼈대

| 이름                                                             | 무엇                                                                                                                   |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `.spScreen(_:note:end:actions:)`                                 | 가운데 제목과 둘째 줄, 바 오른쪽, 떠 있는 단추, 바탕. 단추만큼 스크롤 끝에 자리를 남기고 키보드가 올라오면 단추를 숨김 |
| `SpFloatingMenu(_:closeLabel:systemImage:actions:)`              | 행동이 하나면 바로 실행, 여럿이면 위로 펼침. `actions`는 위에서 아래 순서라 가장 자주 쓰는 것이 마지막                 |
| `SpFloatingButton(_:systemImage:action:)`                        | 글이 있는 캡슐 단추                                                                                                    |
| `.spSheet(_:description:closeLabel:isPresented:content:footer:)` | 내용만큼 높은 시스템 시트. `footer`의 단추는 `.sp(...)` 스타일이면 저절로 넓은 캡슐이 됨                               |
| `SpAlerts.useTint(_:)`                                           | 시스템 알림창의 진행 단추를 `primary`로. 결정을 묻는 창은 시스템의 `.alert`를 그대로 씀                                |
| `.spFloatingFace(_:isStrong:)`                                   | 떠 있는 것의 재질. iOS 26 은 유리, 그 전은 면과 선과 그림자                                                            |

### 3.3 내용

| 이름                                        | 웹 대응물                          | 무엇                                                                    |
| ------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| `.buttonStyle(.sp(_:size:isWide:))`         | `Button`                           | `strong` · `outline` · `secondary` · `ghost` · `destructive` · `signal` |
| `.toggleStyle(.spSwitch)` · `(.spCheckbox)` | `Switch` · `Checkbox`              | 화면 낭독기에는 시스템의 `Toggle`로 보임                                |
| `.spField(hasError:)`                       | `Input`                            | `TextField` · `SecureField`의 테두리와 높이                             |
| `SpSegments`                                | `ToggleGroup`                      | 나란한 선택                                                             |
| `SpSectionBar` · `SpItemRow` · `SpNavRow`   | 목록 머리 · `Item` · 사이드바 항목 | 전체 폭 행                                                              |
| `SpSettingToggle` · `SpSettingRow`          | `SettingsRow`                      | 설정. 스위치는 오른쪽, 고르기는 이름 아래                               |
| `SpHairline`                                | `Separator`                        | `1pt` 선                                                                |

화면 글자(닫기, 취소)는 패키지에 넣지 않고 모두 인자로 받습니다. 앱이 번역을 가지기 때문입니다.

## 4. 이미 자기 화면 틀이 있는 앱

앱이 시트와 메뉴를 직접 그리는 층을 이미 가지고 있으면 그 층을 두고 수치와 규칙만 따라도 됩니다. 이때 지킬 것은 `radius.sheet` · `radius.box`, `space.sheet-*`, 시트 높이 규칙(`docs/ios/RULES.md` 5절), 끌어내려 닫기, 나가기 동작, 동작 줄이기입니다.

## 5. 검증

```bash
bun run tokens:build
bun run ios:test
bun run ios:gallery <시뮬레이터 UDID> <사진을 둘 디렉터리> --theme=light --text-size=accessibility-large
```

- `ios:test`는 네 테마의 색 수와 글자 대비, 누르는 크기, 반경, 글자 단계를 확인합니다.
- `bun test`의 `scripts/ios-source.test.ts`는 Swift 소스에 직접 적은 색, 600 을 넘는 굵기, 재질 파일 밖의 그림자, 둥근 내용이 없는지 확인합니다.
- `ios:gallery`는 패키지와 견본 앱을 시뮬레이터용으로 빌드해 화면 7장을 찍습니다. macOS 와 Xcode 가 필요합니다.
