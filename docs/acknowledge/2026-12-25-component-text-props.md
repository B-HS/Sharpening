# 결정 기록 — 컴포넌트 문구 속성 `labels`와 `LocaleProvider`

- **일자**: 2026-12-25
- **요청**: Sharpening 에 언어별 문구 속성을 추가한다. 지금 쓰는 곳은 고치지 않아도 같은 한국어가 나와야 한다. 여러 개 고르기, 링크 컴포넌트 바꾸기 같은 다른 기능은 이번에 넣지 않는다.

## 배경

접근성 이름과 버튼 글자가 한국어로 고정돼 있어, 한국어 · 영어 · 일본어를 함께 쓰는 사이트가 `Dialog` · `Sheet`의 닫기 버튼, `Paginator`, `Sidebar`, `Calendar`를 쓰지 못하고 직접 만들었습니다. 이 사이트들은 next-intl 문구를 서버 컴포넌트와 클라이언트 컴포넌트 양쪽에서 넘깁니다.

## 결정

1. 고정 문구가 있는 컴포넌트는 `labels` 속성 하나로 문구를 받습니다. 일부만 넘길 수 있고, 넘기지 않은 문구는 지금 글자 그대로입니다. 문구마다 속성을 하나씩 늘리지 않습니다.
2. `LocaleProvider`(`@sharpening/core/lib/locale`)를 화면 위쪽에 한 번 두면 그 아래 모든 클라이언트 컴포넌트의 언어와 문구가 바뀝니다. 겹쳐 두면 안쪽에서 넘긴 문구만 바뀝니다.
3. 문구는 약한 것부터 기본 문구, 바깥 `LocaleProvider`, 안쪽 `LocaleProvider`, `labels`, 이미 있던 속성(`placeholder`, `ariaLabel` 등) 순으로 덮습니다. `undefined`는 앞의 문구를 지우지 않습니다.
4. 문구는 모두 문자열입니다. 이름이나 개수가 들어가는 자리는 `{name}`, `{count}`로 적고 컴포넌트가 채웁니다. 함수가 아니므로 서버 컴포넌트에서 클라이언트 컴포넌트로 넘길 수 있습니다.
5. 문구 이름은 `packages/shadcn/lib/labels.ts`의 `SharpeningLabels` 한 곳에 묶음별로 적습니다. 묶음 이름은 컴포넌트 파일 이름의 camelCase 입니다. 같은 뜻의 속성이 이미 있으면 그 속성과 같은 이름을 씁니다(`combobox.placeholder`, `dataTable.emptyMessage`, `mediaImage.fallbackLabel`).
6. 문구가 이미 있는 속성 하나뿐인 컴포넌트(`DataTable`, `DatePicker`, `GoToTop`, `InputOtp`, `MediaImage`)에는 `labels`를 더하지 않습니다. 그 속성과 `LocaleProvider`로 바꿉니다. 문구가 둘 이상이 된 `DatePicker`와 `MediaImage`는 뒤에 `labels`를 받게 됐습니다(`docs/acknowledge/2026-12-25-date-input-and-media-states.md`).
7. 서버 컴포넌트는 서버 컴포넌트로 남습니다. `Markdown`, `PaginationPrevious`, `PaginationNext`, `BreadcrumbEllipsis`, `PostCard`, `Trace`, `UserCard`는 `LocaleProvider`를 읽지 못하므로 `labels`로 받습니다. `CodeBlock`의 문구는 클라이언트인 복사 버튼에만 있어 `LocaleProvider`를 따릅니다.
8. 요일, 날짜 버튼 이름, 달력 격자 이름의 연월은 `LocaleProvider`의 `locale`로 `Intl.DateTimeFormat`이 만듭니다. 기본값은 `ko`입니다. `Calendar`에 `locale` 속성을 따로 두지 않습니다. 한 곳만 바꾸려면 그 자리를 `LocaleProvider`로 감쌉니다. `Intl`은 유효하지 않은 날짜에 예외를 내므로, 유효하지 않은 `selected`와 `defaultMonth`는 넘기지 않은 것으로 다룹니다.
9. 안에 든 클라이언트 컴포넌트의 문구를 대신 받는 속성은 만들지 않습니다. `DatePicker` 안의 `Calendar`, `LogFeed` 안의 `ImageLightbox`, `Markdown` 안의 복사 버튼은 스스로 `LocaleProvider`를 읽습니다.
10. 개수 문구는 단수와 복수를 가르지 않습니다. 영어는 `Lines: {count}`처럼 수에 따라 바뀌지 않는 문장으로 씁니다.
11. `Toaster`의 기본 문구는 지금 나오는 sonner 의 영어(`Notifications`, `Close toast`) 그대로입니다. 한국어로 바꾸면 지금 쓰는 곳의 결과가 달라집니다.
12. `LocaleProvider`는 `components/`가 아니라 `lib/`에 둡니다. 그리는 모양이 없고 다른 컴포넌트가 가져다 쓰는 모듈이라, 레지스트리로 받는 쪽에도 의존 항목으로 함께 설치됩니다. 컴포넌트 수 81종은 그대로입니다.
13. `@sharpening/core`의 개발 의존성에 `react-dom`, `@types/react-dom`, `@happy-dom/global-registrator`를 더합니다. 문구가 실제로 바뀌는지 화면을 그려 단위 시험으로 확인하려는 것이고, 세 패키지 모두 다른 워크스페이스가 이미 씁니다. 받는 쪽의 의존성은 그대로입니다.
14. `bun run verify`가 `packages/shadcn`의 `components` · `internal` · `lib`에서 직접 적은 화면 글자, 접근성 이름, 토스트 문구를 위반으로 잡습니다(`scripts/lib/fixed-labels.ts`). 언어와 무관한 표식은 같은 파일의 `LANGUAGE_NEUTRAL_TEXTS`에 적은 것만 허용합니다. 다른 파일에서 가져온 기본 문구(`*_LABELS`)를 `labels` 없이 바로 읽는 것도 잡습니다.
15. 컴포넌트 문서의 데모가 `@shared/lib/locale`을 import 할 수 있게 하고, 코드 탭에는 `@sharpening/core/lib/locale`로 보여 줍니다. `Calendar` 데모에 영어 예시를 하나 더하고, `Paginator` 데모는 `labels`로 이름을 서로 다르게 줍니다.

## 바꾸지 않은 것

- 이미 있는 속성으로 모두 바꿀 수 있는 것: `Breadcrumb` · `Pagination` · `LinkGroup` · `NavigationMenu`의 `aria-label`, `Spinner`의 `label`, `Slider`의 `thumbLabels`, `Progress`의 `getValueLabel`.
- 언어와 무관한 표식: `NOTE` · `TIP` 같은 콜아웃 표시, `MARKDOWN · GFM`(`docs/ai/RULES.md` 2절), `ESC`와 단축키, `https://example.com`, `DatePicker`의 `YYYY-MM-DD`, 위치 표시 `1 / 3`.
- `DatePicker` 트리거의 `<이름>, <날짜>`와 `InputOtp` 칸의 `<이름> <번호>`: 잇는 순서가 세 언어에서 통합니다.
- `Chart`의 숫자 형식: 한국어 · 영어 · 일본어의 결과가 같습니다.
- `DataTable`의 정렬 기준 언어 `ko`: 문구가 아니라 정렬 동작입니다. 다른 언어의 정렬이 필요해지면 따로 정합니다.

## 기각한 방법

- **문구마다 속성을 하나씩 두는 방법**(`closeLabel`, `previousMonthLabel` 등 약 150개): 이름만 보고 쓸 수 있지만 쓰는 자리마다 같은 문구를 다시 넘겨야 하고, 빠뜨리면 그 자리만 한국어로 나옵니다. `Editor`는 속성 42개 중 35개가 문구가 됩니다. 이미 있는 속성과 이름을 맞추는 원칙은 가져왔습니다.
- **컴포넌트마다 한국어 · 영어 · 일본어 묶음을 함께 배포하는 방법**: 번역을 쓰지 않아도 되지만 쓰는 자리마다 언어를 골라 넘겨야 합니다. 번역 검수가 필요하고, 사이트가 이미 가진 번역 문구와 두 곳으로 나뉩니다. 나중에 더해도 `SharpeningLabels` 모양을 그대로 쓰므로 호환이 깨지지 않습니다. 여러 프로젝트에서 같은 번역이 되풀이되면 다시 검토합니다.
- **문구를 함수로 받는 방법**: 복수형과 어순을 자유롭게 쓸 수 있지만 서버 컴포넌트에서 클라이언트 컴포넌트로 넘기면 빌드가 실패합니다.
- **`LocaleProvider`를 82번째 컴포넌트로 만드는 방법**: 문서 화면에 바로 나오지만 데모, 카탈로그, 고정된 개수, 기준 이미지가 함께 늘어납니다. 그릴 모양이 없어 데모로 보일 것이 없습니다.
- **`messages`라는 이름**: `Message` · `MessageScroller`의 대화 목록이나 next-intl 의 문구 파일과 헷갈립니다.

## 감수한 점

- 서버 컴포넌트에 `labels`를 빠뜨리면 오류 없이 한국어가 나옵니다. 문서의 속성 설명에 서버 컴포넌트라는 사실을 적습니다.
- `LocaleProvider`에 `locale`만 주면 요일은 그 언어, 버튼 이름은 한국어로 섞입니다. 둘을 함께 넘기는 것을 기본 사용법으로 적습니다.
- `{name}`의 이름을 틀리게 적으면 타입 오류 없이 그대로 보입니다. next-intl 의 `t()`는 개발 환경에서 값이 없는 자리를 오류(`FORMATTING_ERROR`)로 보고 키 이름을 돌려주므로(`next-intl` 4.17.4 로 확인), 이 문구 묶음은 `useMessages` · `getMessages`로 꺼냅니다.
- `locale`은 `ja` 같은 BCP 47 값이어야 합니다. `jp`처럼 없는 언어는 실행 환경의 기본 언어로 바뀌어 서버와 브라우저의 글자가 달라질 수 있고, `ko_KR`처럼 형식이 틀리면 예외가 납니다.
- npm 패키지와 레지스트리로 복사한 컴포넌트를 섞어 쓰면 context 가 둘이라 `LocaleProvider`가 다른 쪽에 듣지 않습니다.
- 속성 기본값이 구조 분해에서 빠지는 문구 속성은 컴포넌트 문서의 기본값 칸이 비므로 설명에 기본 문구를 적습니다.

## 확인

저장소 밖 복사본에 `Dialog`, `Pagination`, `Paginator`, `Calendar`, `DatePicker`, `CodeBlock`, `Markdown`, `GoToTop`, `Toaster`를 먼저 적용해 봤습니다.

- `packages/shadcn` 타입 검사, 레지스트리 빌드 시험, `verify` 시험이 통과했습니다.
- 문구를 넘기지 않으면 지금과 같은 한국어가 나오고, 일본어 문구를 넘긴 화면에는 한글이 남지 않았습니다.
- 서버 컴포넌트 페이지에서 `LocaleProvider`에 문자열 문구를 넘긴 Next.js 빌드가 통과했고, 만들어진 HTML 에 일본어 문구와 요일이 들어 있었습니다.
- 1990년부터 60년의 날짜에서 `Intl`의 한국어 결과가 지금 글자와 같았습니다(Node 26.13.1, Bun 1.4.5).
- 묶음 크기(최소화 뒤 gzip, 외부 라이브러리 제외): `Dialog` 1177 -> 1358, `Paginator` 2192 -> 2448, `Calendar` 1818 -> 2101, `Toaster` 877 -> 1122바이트. 함께 쓰는 코드가 매번 들어 있어 여러 개를 같이 쓰면 합보다 작습니다.
- 나머지 컴포넌트, E2E, `test:consumer`, Safari 와 Firefox 의 날짜 글자는 이 결정을 적을 때 확인하지 않았습니다.

전체에 적용한 뒤(2026-12-25) 확인한 것은 아래와 같습니다.

- 단위 시험, `verify`(위반 0건), `build:packages`, `test:consumer`(npm 과 같은 tarball 을 설치한 Next.js 앱의 서버 페이지에서 `LocaleProvider`에 넘긴 문구가 `Dialog` 닫기 버튼 이름이 됨), 쇼케이스 `build`가 통과했습니다.
- E2E(Chromium)는 4028건 가운데 4007건이 통과했습니다. 실패한 21건은 문서와 예시를 더해 바뀐 컴포넌트 문서 화면이고, 기준 이미지 갱신이 남아 있습니다. 페이지 예시 화면은 모두 기준 이미지와 차이가 0입니다. 상태는 `docs/PROCESS.md`에 적습니다.
- Safari 와 Firefox 의 날짜 글자는 확인하지 않았습니다.

## 사용하는 쪽이 할 일

- 한국어만 쓰는 곳은 고칠 것이 없습니다.
- 여러 언어를 쓰는 곳은 `LocaleProvider`를 번역 provider 안쪽, `Toaster`를 포함한 화면 전체의 바깥쪽에 둡니다. 서버에서 바로 그리는 7번의 컴포넌트에는 같은 문구 묶음을 `labels`로 넘깁니다.
- 문구 파일은 한국어를 포함한 모든 언어에 같은 묶음과 이름으로 적습니다. 문구 타입을 한국어 파일에서 구하거나 언어별 키가 같은지 시험하는 사이트는 한국어 파일에 없으면 타입 검사나 시험이 실패합니다.

## 적용 시점

- 컴포넌트에 화면 글자나 접근성 이름을 새로 넣을 때는 글자를 직접 적지 않고 `SharpeningLabels`에 이름을 더한 뒤 한국어 기본 문구를 둡니다.
