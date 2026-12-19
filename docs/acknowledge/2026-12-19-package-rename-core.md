# 결정 기록 — 컴포넌트 패키지의 게시 이름을 `@sharpening/core`로

- **일자**: 2026-12-19
- **요청**: `@sharpening/shadcn`이 아니라 `@sharpening/core`로 배포한다.

## 결정

1. `packages/shadcn`의 `package.json` `name`을 `@sharpening/core`로 바꿉니다. 나머지 세 패키지(`@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/native`)의 이름은 그대로입니다.
2. 새 이름은 `0.3.0`부터 게시합니다. `@sharpening/shadcn@0.2.0`은 같은 날 이름을 바꾸기 전에 이미 게시됐고, npm 은 게시한 이름과 버전을 다시 쓰지 못하게 합니다. `@sharpening/shadcn`은 `0.2.0`이 마지막 버전으로 남습니다.
3. 버전은 네 패키지가 함께 올라갑니다(lockstep). `@sharpening/core`의 peer 는 `@sharpening/css` · `@sharpening/scrollbar-toc` `^0.3.0`입니다.
4. 저장소 폴더 `packages/shadcn`은 그대로 둡니다. 지시는 게시 이름이고, 폴더를 옮기면 경로 별칭 · 스크립트 · 문서의 경로가 모두 바뀝니다. `package.json`의 `repository.directory`도 `packages/shadcn`입니다.
5. 바꾸지 않는 것: 레지스트리 아이템 이름(`@sharpening/<name>`)과 `components.json`의 `registries` 네임스페이스 `@sharpening`, 토큰과 클래스 접두사(`--sp-*`, `.sp-*`), shadcn/ui 를 가리키는 문서 이름(`docs/adapters/nextjs-shadcn.md`, `docs/ai/EXTENDING-SHADCN.md`)과 패키지 설명 · 키워드의 `shadcn`.
6. 문서: 현행 문서(`README`, `docs/adapters`, `docs/ai`, `docs/memory`, `docs/HANDOFF.md`, `docs/llms.txt`, `CHANGELOG.md`, 배포용 skills)는 새 이름으로 고칩니다. 그때의 사실을 적은 기록(`docs/bug`, `docs/acknowledge`, `docs/history`, `docs/PROCESS.md`의 지난 항목, 날짜가 붙은 `docs/quality-assurance` 문서)은 옛 이름 그대로 둡니다.

## 함께 바뀐 것

- 워크스페이스 의존(`apps/showcase/package.json`), `next.config.ts`의 `transpilePackages`, `globals.css`와 소비자 템플릿의 테마 import(`@sharpening/core/theme`), 소비자 템플릿의 컴포넌트 import.
- 컴포넌트 문서 생성기의 import 경로 접두어와 변경 이력의 도입 항목 표시(`` `@sharpening/core` 컴포넌트 ``), 그에 맞춘 `CHANGELOG.md`의 지난 항목 문구와 생성물.
- 묶음 파일 이름(`sharpening-core-<버전>.tgz`)과 그것을 쓰는 테스트 · 문서.
- 레지스트리 CDN 주소: `https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json`.
- 기준 이미지 99장(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 5절).

## 사용하는 쪽이 할 일

- 의존성을 `@sharpening/core`로 바꾸고 import 경로, 테마 import, `transpilePackages`, 레지스트리 주소의 `@sharpening/shadcn`을 `@sharpening/core`로 바꿉니다(`CHANGELOG.md` `0.3.0`).

## 남은 일

- npm 의 `@sharpening/shadcn`에는 2026-12-19 에 사용 중단 안내 `Renamed to @sharpening/core. Use @sharpening/core instead.`를 붙였습니다(수동 워크플로 `npm-deprecate.yml`, `docs/memory/npm-publishing.md` 10절). `0.2.0`은 그대로 설치됩니다.
- trusted publishing 은 `@sharpening/core`를 포함한 네 패키지에 등록합니다(`docs/memory/npm-publishing.md` 12절).
