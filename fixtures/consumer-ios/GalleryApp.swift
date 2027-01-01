import SharpeningUI
import SwiftUI

@main
struct GalleryApp: App {
    private let screen = UserDefaults.standard.string(forKey: "screen") ?? "folders"
    private let palette = SpPalette(rawValue: UserDefaults.standard.string(forKey: "palette") ?? "") ?? .neutral
    private let isLight = UserDefaults.standard.string(forKey: "theme") == "light"

    var body: some Scene {
        WindowGroup {
            GalleryRoot(screen: screen).environment(\.spPalette, palette).preferredColorScheme(isLight ? .light : .dark)
        }
    }
}

enum GalleryPlace: Hashable { case list, menu, document, settings, form, confirm }

struct GalleryRoot: View {
    @State private var path: [GalleryPlace]

    init(screen: String) {
        let places: [String: GalleryPlace] = ["list": .list, "menu": .menu, "document": .document, "settings": .settings, "form": .form, "confirm": .confirm]
        _path = State(initialValue: places[screen].map { [$0] } ?? [])
    }

    var body: some View {
        NavigationStack(path: $path) {
            FoldersScreen().navigationDestination(for: GalleryPlace.self) { place in
                switch place {
                case .list, .menu, .form, .confirm: ListScreen(place: place)
                case .document: DocumentScreen()
                case .settings: SettingsScreen()
                }
            }
        }
    }
}

struct FoldersScreen: View {
    private let rows = [("찾기", "magnifyingglass", 0), ("오늘", "sun.max", 3), ("모든 항목", "tray.full", 28), ("일정", "calendar", 0), ("첨부", "paperclip", 0)]

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                ForEach(rows, id: \.0) { row in NavigationLink(value: GalleryPlace.list) { SpNavRow(row.0, systemImage: row.1, count: row.2 == 0 ? nil : row.2) } }
                SpHairline()
                ForEach(["회사", "집", "읽을거리"], id: \.self) { name in NavigationLink(value: GalleryPlace.list) { SpNavRow(name, systemImage: "folder", count: 4) } }
            }
            .buttonStyle(.plain)
        }
        .background { Rectangle().fill(.sp(.sidebar)).ignoresSafeArea() }
        .navigationTitle("Sharpening")
        .toolbarTitleDisplayMode(.inlineLarge)
        .toolbar { ToolbarItemGroup(placement: .topBarTrailing) { NavigationLink(value: GalleryPlace.settings) { Image(systemName: "gearshape") }.accessibilityLabel("설정") } }
    }
}

struct ListScreen: View {
    let place: GalleryPlace
    @State private var isEditing = false
    @State private var isAsking = false
    @State private var name = "주간 회의"
    @State private var place2 = "3층 회의실"
    @State private var repeats = "week"
    @State private var isWholeDay = false

    private let parts = [
        ("고정", [("가을 업데이트 준비", "남은 일은 아래에 모으고, 정한 것은 회의 메모에 적는다.", "11:54")]),
        ("오늘", [("주간 회의", "오늘 정한 것과 다음 회의 시간", "10:18"), ("제주 여행", "비행기는 금요일 오전 9시 20분", "07:18")]),
        ("지난 7일", [("장보기", "우유, 달걀 한 판, 대파", "12. 31."), ("원두 기록", "15g에 물 240g, 2분 40초", "12. 30."), ("베란다 텃밭", "토마토는 창가 쪽 화분에", "12. 29.")]),
    ]

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                ForEach(parts, id: \.0) { part in
                    SpSectionBar(part.0, count: part.1.count)
                    ForEach(part.1, id: \.0) { row in NavigationLink(value: GalleryPlace.document) { SpItemRow(row.0, note: row.1, value: row.2) }.buttonStyle(.plain) }
                }
            }
        }
        .spScreen("모든 항목", note: "항목 6개") {
            Button("정렬", systemImage: "slider.horizontal.3") { isEditing = true }
            Menu("더 보기", systemImage: "ellipsis") {
                Button("고르기", systemImage: "checklist") {}
                Button("지우기", systemImage: "trash", role: .destructive) { isAsking = true }
            }
        } actions: {
            SpFloatingMenu(
                "새로 만들기", closeLabel: "닫기", systemImage: "square.and.pencil", isInitiallyOpen: place == .menu,
                actions: [
                    SpAction("record", label: "녹음", systemImage: "mic") {}, SpAction("scan", label: "문서 스캔", systemImage: "doc.viewfinder") {},
                    SpAction("photo", label: "사진과 영상", systemImage: "camera") {}, SpAction("new", label: "새 항목", systemImage: "square.and.pencil") { isEditing = true },
                ])
        }
        .spSheet("일정 고치기", closeLabel: "닫기", isPresented: $isEditing) {
            VStack(alignment: .leading, spacing: 18) {
                field("제목") { TextField("제목", text: $name).spField() }
                field("장소") { TextField("장소", text: $place2).spField() }
                field("반복") { SpSegments("반복", value: $repeats, options: [("none", "안 함"), ("day", "매일"), ("week", "매주")]) }
                Toggle("종일", isOn: $isWholeDay).toggleStyle(.spCheckbox)
            }
            .padding(SpMetric.Space.sheetSide)
        } footer: {
            Button("취소") { isEditing = false }.buttonStyle(.sp(.outline))
            Button("저장") { isEditing = false }.buttonStyle(.sp())
        }
        .spSheet("항목을 지울까요?", description: "휴지통에서 30일 동안 되돌릴 수 있습니다.", closeLabel: "닫기", isPresented: $isAsking) {
            EmptyView()
        } footer: {
            Button("취소") { isAsking = false }.buttonStyle(.sp(.outline))
            Button("지우기") { isAsking = false }.buttonStyle(.sp(.destructive))
        }
        .task {
            if place == .form { isEditing = true }
            if place == .confirm { isAsking = true }
        }
    }

    private func field(_ label: String, @ViewBuilder control: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: SpMetric.Space.controlGap) {
            Text(label).spText(.label, .medium).foregroundStyle(.sp(.foreground))
            control()
        }
    }
}

struct DocumentScreen: View {
    @State private var isDone = true

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("가을 업데이트 준비").spText(.title, .semibold)
                Text("10월 둘째 주에 내보낸다. 남은 일은 아래에 모으고, 정한 것은 회의 메모에 적는다.").spText(.body)
                Toggle("아이콘 새로 그리기", isOn: $isDone).toggleStyle(.spCheckbox)
                Toggle("번역 확인", isOn: .constant(false)).toggleStyle(.spCheckbox)
            }
            .foregroundStyle(.sp(.foreground))
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(SpMetric.Space.side)
        }
        .spScreen("회사", note: "217자 · 11:54") {
            Button("공유", systemImage: "person.2") {}
            Button("더 보기", systemImage: "ellipsis") {}
        } actions: {
            SpFloatingButton("댓글 남기기", systemImage: "text.bubble") {}
        }
    }
}

struct SettingsScreen: View {
    @State private var isNotified = true
    @State private var isHidden = false
    @State private var size = "medium"

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                SpSectionBar("알림")
                SpSettingToggle("이 기기에서 알림 받기", hint: "앱을 닫아 두어도 새 소식이 옵니다.", isOn: $isNotified)
                SpSettingToggle("알림에서 제목 숨기기", hint: "잠금 화면에 제목과 글이 보이지 않습니다.", isOn: $isHidden)
                SpSectionBar("글")
                SpSettingRow("글자 크기", hint: "이 기기에서 본문을 보이는 크기입니다.") {
                    SpSegments("글자 크기", value: $size, options: [("small", "작게"), ("medium", "보통"), ("large", "크게")])
                }
                SpSectionBar("자료")
                SpSettingRow("내보내기", hint: "모든 항목과 첨부를 내려받습니다.", isInline: true) { Button("시작") {}.buttonStyle(.sp(.outline)) }
            }
        }
        .spScreen("설정")
    }
}
