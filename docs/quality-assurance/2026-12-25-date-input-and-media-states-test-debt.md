# 날짜 직접 입력과 이미지 상태 — 테스트 부채

`docs/acknowledge/2026-12-25-date-input-and-media-states.md`를 구현하며 확인하지 못한 항목입니다. 각 항목은 재현 조건, 생략 이유, 남은 위험, 필요 시점 순서로 적습니다. 자동 검사는 단위 시험(`packages/shadcn/tests/date-picker.test.tsx` · `calendar-days.test.tsx` · `image-lightbox.test.tsx` · `media-image.test.tsx`)과 E2E(`date-picker-input.e2e.ts` · `image-lightbox-states.e2e.ts`)이고, 모두 happy-dom 과 Chromium 에서만 돕니다.

## 1. `DatePicker` 직접 입력

1. iPhone Safari 의 입력 확대와 숫자 키보드
    - 재현 조건: 실제 iPhone 의 Safari 에서 `hasDateInput`을 켠 `DatePicker`를 열고 입력 줄을 누름. `Dialog` 안과 밖에서 모두 봅니다.
    - 생략 이유: 실제 기기가 없습니다. Chromium 의 휴대폰 흉내에는 화면 키보드와 자동 확대가 없습니다.
    - 남은 위험: 입력 글자가 `16px`보다 작아 누를 때 화면이 확대될 수 있습니다. `inputMode='numeric'` 키보드에 구분 기호나 `Enter`가 없어도 숫자 8자리로 확정되는지, 키보드가 올라온 동안 입력 줄과 오류 줄이 가려지지 않는지 모릅니다. 팝오버 높이는 화면에 남은 높이로 정하지만 iOS 의 키보드는 그 높이를 줄이지 않을 수 있습니다.
    - 필요 시점: calendar 나 trip 의 날짜 칸을 `DatePicker`로 바꿔 배포하기 전.
2. Safari 의 조합 입력과 창 초점
    - 재현 조건: macOS Safari 에서 한글이나 일본어 입력기로 전각 숫자를 조합하다 `Enter`와 `Escape`를 누름. 적던 글자를 두고 다른 탭과 다른 앱에 다녀옴.
    - 생략 이유: 이 저장소의 E2E 는 Chromium 하나만 돕니다. `compositionend` 뒤에 `keyCode` `229`로 오는 키는 만들어 낸 이벤트로만 확인했습니다.
    - 남은 위험: 이벤트 순서가 알려진 것과 다르면 조합을 끝내는 `Enter`가 날짜를 확정하거나 `Escape`가 달력을 닫습니다. 창이 초점을 잃을 때 `document.activeElement`가 입력 그대로가 아니면 적던 글자가 확정됩니다.
    - 필요 시점: 위 1번과 같음. Safari 에서 날짜가 저절로 바뀐다는 제보가 있을 때.
3. Firefox
    - 재현 조건: Firefox 에서 `date-picker-input.e2e.ts`와 같은 순서로 조작함. 낮은 화면에서 팝오버 안을 스크롤하고 `Tab`과 `Shift + Tab`으로 달력과 입력 줄을 오가며, 적던 글자를 두고 `Ctrl + Tab`으로 다른 탭에 다녀옵니다.
    - 생략 이유: 위와 같이 Chromium 하나만 돕니다.
    - 남은 위험: 창 초점, 달력을 누를 때의 초점 고정, 키보드로 옮긴 포커스를 따라가는 스크롤(`:focus-visible`), 자리를 차지하는 스크롤 막대가 있을 때의 팝오버 폭이 다를 수 있습니다. 자리를 차지하는 막대는 Chromium 에서 폭 `15px`로 흉내 내 가로 넘침이 없는 것만 봤습니다.
    - 필요 시점: 브라우저 지원 범위를 정할 때(`docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절 8번).
4. 화면 낭독기
    - 재현 조건: VoiceOver(macOS · iOS)와 NVDA 로 트리거에 `aria-invalid`와 `aria-describedby`를 준 `DatePicker`를 읽고, 입력 줄에 `2026.02.30`을 적음. 고를 수 없는 날과 오늘에 방향키로 감.
    - 생략 이유: DOM 속성만 확인했고 실제 낭독은 듣지 않았습니다.
    - 남은 위험: `aria-invalid`는 버튼 역할에서 읽히지 않을 수 있어 이유가 `aria-describedby`로만 전달됩니다. 오류 줄(`role='alert'`)과 `aria-describedby`가 같은 문구를 두 번 읽거나, 적는 동안 알림이 이어질 수 있습니다.
    - 필요 시점: 위 1번과 같음.
5. 리눅스 글꼴에서 오류 문구의 줄 수
    - 재현 조건: `Noto Sans CJK KR`로 한글을 그리는 환경(CI 의 e2e 잡)에서 `YYYY.MM.DD 형식의 올바른 날짜를 입력하세요.`를 띄움.
    - 생략 이유: macOS 에서만 봤습니다. 한국어 기본 문구는 한 줄, 영어 문구는 두 줄입니다.
    - 남은 위험: 한국어 문구가 두 줄이 되면 오류 줄이 `24px`에서 `40px`로 커집니다. 넘침과 화면 밖으로 나감은 E2E 가 두 환경에서 같이 잡지만, 줄 수는 단언하지 않습니다.
    - 필요 시점: CI 의 e2e 잡이 처음 돈 뒤, 또는 오류 문구를 바꿀 때.

## 2. `ImageLightbox` 상태

1. 화면 낭독기의 불러오는 중과 실패 알림
    - 재현 조건: VoiceOver 와 NVDA 로 `status: 'loading'`인 이미지를 열고 `status: 'error'`로 바꿈. 원본 내려받기에 실패하는 이미지와 이미 실패한 이미지로 넘김.
    - 생략 이유: `role='status'` 칸이 창에 계속 남고 글자가 바뀌는 것만 단위 시험과 E2E 로 확인합니다. 상태를 쓰지 않는 이미지에서 실패한 이미지로 넘길 때도 같은 칸이 남습니다.
    - 남은 위험: `Spinner`가 사라지는 순간과 겹쳐 실패 알림이 빠지거나, 알림과 실패 상자의 이름을 두 번 읽을 수 있습니다. 처음부터 실패한 이미지를 열면 칸이 글자와 함께 생기므로 알림이 나오지 않을 수 있습니다.
    - 필요 시점: storage 의 크게 보기 창을 `ImageLightbox`로 바꿔 배포하기 전.
2. 주소를 받은 뒤 원본을 내려받는 동안의 E2E
    - 재현 조건: `status: 'loading'`으로 연 창에서 `status`를 빼고 느린 `url`을 넣음.
    - 생략 이유: 쇼케이스에는 열린 창의 이미지 목록을 바꾸는 화면이 없습니다. E2E 는 서버 데이터를 바꿔 처음 상태만 만듭니다. 이 전환은 단위 시험과 저장소 밖의 확인용 화면(Chromium)으로 봤습니다.
    - 남은 위험: 전환하는 동안 틀의 크기가 회귀해도 E2E 가 잡지 못합니다.
    - 필요 시점: 쇼케이스에 주소를 나중에 받는 예시를 더할 때.
3. Safari 와 Firefox
    - 재현 조건: 두 브라우저에서 작은 그림이 있는 이미지와 없는 이미지를 열어 원본으로 바뀌는 순간을 봄.
    - 생략 이유: Chromium 하나만 돕니다.
    - 남은 위험: `decoding='sync'`의 동작이 달라 바뀌는 순간 빈 화면이 한 번 비칠 수 있습니다.
    - 필요 시점: 위 1번과 같음.
