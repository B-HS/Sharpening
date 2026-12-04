# ScrollbarToc 데모 — 두 번째 인디케이터 묶음이 늘 떠서 문서 오른쪽 열의 선과 글자 위에 놓이던 문제

## 대상 파일

- `apps/showcase/src/features/component-demo/scrollbar-toc-demo.client.tsx`
- 사용 지침: `apps/showcase/src/entities/component-doc/content/scrollbar-toc.ts`("두 번째 인스턴스는 필요할 때만 마운트")
- 회귀 테스트: `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`의 `ScrollbarToc 데모의 두 번째 인디케이터는 처음에 마운트되지 않고 켤 때만 나타났다가 끄면 사라진다`

## 증상

- `/components/scrollbar-toc`는 문서 페이지 자체의 `ScrollbarToc`(오른쪽 끝 `8px`)를 이미 갖고 있습니다. 데모가 두 번째 `ScrollbarToc`를 처음부터 마운트해, 쉬는 상태에서도 데모 문서의 인디케이터 묶음이 화면에 고정돼 문서 페이지 오른쪽 열의 선과 글자 위에 놓였습니다.

## 원인

- 데모가 `ScrollbarToc`를 조건 없이 렌더링했습니다. 인디케이터는 `position: fixed`라 데모 영역이 아니라 뷰포트에 놓이고, 문서 페이지의 인디케이터 레일(`40px`) 밖으로 나옵니다.

## 해결

- 데모 머리 바에 `인디케이터 켜기` · `인디케이터 끄기` 토글 버튼(`aria-pressed`)을 두고, 켰을 때만 두 번째 `ScrollbarToc`를 마운트합니다. 켠 인디케이터는 `rightOffset` `184`(문서 인디케이터 오른쪽 `8` + 펼친 라벨 `168` + 간격 `8`)로 문서 인디케이터의 펼친 라벨과 겹치지 않는 왼쪽에 놓입니다. 콘텐츠 파일의 사용 지침("두 번째 인스턴스는 필요할 때만 마운트")과 같은 형태입니다.
- 측정(`1440x900`, `/components/scrollbar-toc`): 쉬는 상태에서 `scrollbar-toc-group` 6개(문서 페이지 것만), 켜면 9개(데모 3개 추가, 데모 항목 `1. 배포 전 점검` 등 8개가 `x 1242 ~ 1246`), 끄면 다시 6개입니다. `380`에서는 인디케이터가 숨는 폭이라 켜도 보이지 않습니다.

## 적용 시점

- 문서 페이지처럼 이미 `ScrollbarToc`가 있는 화면에 두 번째 인스턴스를 데모로 둘 때는 사용자가 켤 때만 마운트합니다.
