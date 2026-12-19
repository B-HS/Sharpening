# npm 게시 절차 (`@sharpening/*`)

`@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/native`, `@sharpening/core` 네 패키지를 npm 공개 레지스트리에 올리는 절차입니다. 게시 방식은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`의 후속 사용자 결정 1번과 두 번째 후속 사용자 결정 1번입니다. 버전 태그를 올려 검증이 끝날 때마다 GitHub Actions 가 그 태그 버전으로 게시합니다. 첫 게시만 사용자가 저장소 시크릿으로 제공한 npm 토큰으로 하고, 그 뒤에는 trusted publishing(OIDC)으로 옮기며 옮긴 뒤에는 토큰 시크릿을 지웁니다(12절). 같은 `Release` 실행이 쇼케이스와 skills 묶음을 GitHub Pages 한 사이트로 배포합니다(2절, 절차는 `docs/memory/pages-site.md`, skills 묶음 계약은 `docs/memory/skills-distribution.md`). 명령은 모두 저장소 루트에서 실행합니다.

## 1. 현재 상태 (2026-12-19)

- 네 패키지가 npm 에 게시돼 있습니다. `latest`는 `@sharpening/core` · `@sharpening/css` · `@sharpening/scrollbar-toc` · `@sharpening/native` 모두 `0.3.0`입니다. 옛 이름 `@sharpening/shadcn`에는 `0.2.0` 하나만 있습니다. `0.1.0`은 게시한 적이 없습니다.
- 게시 워크플로는 `.github/workflows/release.yml`(이름 `Release`)이고 게시 스크립트는 `bun run publish:packages`(`scripts/publish-packages.ts`)입니다. 2026-12-06 에 게시 없는 수동 실행(실행 `47618910049`)으로 `check` · `ci / verify` · `ci / e2e` · `pack` · `publish-dry-run`이 모두 통과했고 `publish`는 건너뛰어졌습니다. 태그 푸시의 실제 게시는 2026-12-19 에 처음 했습니다(아래).
- 네 패키지의 `package.json`에는 `private`이 없고 `license`(`MIT`), `repository`(`directory`에 패키지 경로), `homepage`, `bugs`, `publishConfig.access`(`public`)가 있습니다. `repository.url`은 `git+https://github.com/B-HS/Sharpening.git`입니다.
- `scripts/release.ts`는 버전과 `CHANGELOG.md`만 바꿉니다. npm 에 게시하지 않고 git 태그도 만들지 않습니다.
- `release.yml`에 Pages 사이트용 잡 둘(`pages-site`, `deploy-pages`)이 있습니다. `actionlint` `1.7.12`로만 확인했고 GitHub Actions 에서 실행한 적은 없습니다. 이 저장소의 Pages 는 2026-12-06 에 Actions 방식으로 켰습니다(`docs/memory/pages-site.md` 5절).
- 게시 인증은 trusted publishing(OIDC)입니다. 2026-12-20 에 `v0.3.1`로 전환을 확인했습니다(12-6절). 3절의 토큰 절차는 첫 게시(`v0.2.0`, `v0.3.0`) 때 쓴 방식의 기록입니다.
- 2026-12-19: 저장소 시크릿 `NPM_TOKEN`이 등록됐습니다(토큰 만료일 2027-03-19). 버전은 `0.2.0`으로 올렸고(5절), `pack` · `pages-site`가 CI 와 나란히 돌게 바꾼 뒤의 게시 없는 수동 실행 `50489277512`(`5373f10`)에서 `check` · `ci`(전체 E2E 8분할) · `pack` · `pages-site` · `publish-dry-run`이 통과했습니다(5분 38초).
- 2026-12-19 첫 게시: 태그 `v0.2.0`(`4c5c549`)의 `Release` 실행 `50491252438`(6분 36초)이 `@sharpening/css` · `@sharpening/scrollbar-toc` · `@sharpening/native`와 그때 이름이 `@sharpening/shadcn`이던 컴포넌트 패키지를 `0.2.0`, `latest`, provenance 포함으로 게시하고 Pages 를 배포했습니다. `publish` 잡의 러너는 Node `v24.24.0`, npm `11.21.3`입니다.
    - 게시 로그에 `+ <패키지>@0.2.0`이 찍힌 뒤 약 5분 동안 레지스트리 조회(`npm view`, `bun add`)가 `404`였습니다. UTC 13:16:37 ~ 13:19:38 의 조회는 모두 `404`, 13:20:10 에 두 패키지, 13:20:40 에 네 패키지가 `200`이었습니다. 처음 게시하는 패키지는 게시 직후의 `404`를 실패로 보지 않고 몇 분 뒤 다시 확인합니다.
    - 레지스트리에 보이기 전에 요청한 jsDelivr 주소는 `404`가 `max-age=600`으로 캐시됩니다. 같은 패키지의 다른 파일은 `200`이었습니다.
    - 확인한 것: 네 패키지 `dist-tags.latest` `0.2.0`, 컴포넌트 패키지의 peer `@sharpening/css` · `@sharpening/scrollbar-toc` `^0.2.0`, provenance 증명(`https://slsa.dev/provenance/v1`), unpkg `dist/r/button.json`의 `200` · `application/json`, 새 폴더에서 `bun add`로 네 패키지 설치와 `@sharpening/scrollbar-toc/core/track-layout` · `@sharpening/native/tokens` import, Pages `manifest.txt`의 `version=0.2.0`.
- 2026-12-19 이름 변경: 컴포넌트 패키지의 게시 이름을 `@sharpening/core`로 바꿨고 `0.3.0`부터 이 이름으로 게시합니다. npm 의 `@sharpening/shadcn`은 `0.2.0`이 마지막 버전입니다(`docs/acknowledge/2026-12-19-package-rename-core.md`). 이 문서의 2026-12-19 이전 기록에 나오는 `@sharpening/core`는 그때 `@sharpening/shadcn`이라는 이름이었습니다. 같은 날 npm 의 `@sharpening/shadcn`에 사용 중단 안내를 붙였습니다(10절).
- 2026-12-19 둘째 게시: 태그 `v0.3.0`(`3bece93`)의 `Release` 실행 `50494901356`(6분 7초)이 네 패키지를 `0.3.0`으로 게시하고 Pages 를 배포했습니다. 컴포넌트 패키지는 새 이름 `@sharpening/core`로 처음 올라갔습니다.
    - 새 이름의 버전 주소(`/@sharpening%2fcore/0.3.0`)는 UTC 13:55:04 에 `200`이었지만 패키지 주소(`/@sharpening%2fcore`)는 13:57:29 까지 `404`였고 13:58:00 에 `200`이 됐습니다. 그 사이 `npm view`와 `bun add`는 `404`로 끝났습니다. 이미 있던 세 패키지의 `latest`는 그보다 먼저 `0.3.0`이 됐습니다.
    - 확인한 것: `latest` `0.3.0`, `@sharpening/core@0.3.0`의 peer `@sharpening/css` · `@sharpening/scrollbar-toc` `^0.3.0`, jsDelivr `dist/r/registry.json` · `button.json` · `scrollbar-toc.json`과 unpkg `dist/r/button.json`의 `200` · `application/json`, 빈 폴더에서 `bun add`로 네 패키지 설치와 Node import, Pages `manifest.txt`의 `version=0.3.0`. `vendor/` tarball 로 쓰던 다섯 프로젝트를 이 버전의 npm 설치로 바꿔 타입체크 · 테스트 · 빌드가 통과했습니다.

## 2. 게시 흐름

`v<버전>` 태그를 푸시하면 `Release` 워크플로가 아래 잡을 차례로 실행합니다. 앞 잡이 실패하거나 건너뛰어지면 그 잡을 `needs`로 가진 뒤 잡은 건너뛰어집니다.

| 잡                | 실행 조건                                         | 하는 일                                                                                                                                                                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check`           | 태그 푸시, 수동 실행                              | 태그가 `v` + SemVer(프리릴리스 허용, 빌드 메타데이터 불가)인지, 루트 · `packages/*` · `apps/*`의 `package.json` 6개 `version`이 모두 태그 버전과 같은지 봅니다(`bun run publish:packages --check --git-tag=<태그>`). 의존성을 설치하지 않고 실행합니다                                                                                          |
| `ci`              | `check` 통과                                      | `.github/workflows/ci.yml`을 `workflow_call`로 같은 커밋에서 실행합니다(`ci / verify`, `ci / build`, `ci / select`, `ci / e2e (n)`). `e2e_scope: full`을 넘겨 E2E 전체를 러너 8대로 나눠 실행합니다. 브랜치 푸시의 CI 는 같은 잡으로 변경이 영향을 주는 E2E 만 실행합니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.2절) |
| `pack`            | `check` 통과                                      | CI 와 나란히 돕니다. 의존성을 설치하고(`bun install --frozen-lockfile`) 패키지를 묶어(`bun run pack:packages`) `dist/packages/*.tgz` 4개를 아티팩트 `npm-packages`로 올립니다                                                                                                                                                                   |
| `publish`         | 태그 푸시, `ci` · `pack` · `pages-site` 통과      | 아티팩트의 tarball 을 받아 의존성 설치 없이 의존 순서대로 게시합니다. 이미 게시된 버전은 건너뜁니다(6절)                                                                                                                                                                                                                                        |
| `publish-dry-run` | 수동 실행, `pack` 통과                            | `publish`와 같은 단계를 토큰 없이 `npm publish --dry-run`으로 실행합니다. 레지스트리에 올리지 않습니다(8절)                                                                                                                                                                                                                                     |
| `pages-site`      | `check` 통과                                      | `bun run pages:build`로 쇼케이스 정적 내보내기와 skills 묶음 파일을 합친 `dist/pages-site`를 만듭니다. 태그 푸시와 `deploy_pages`를 켠 수동 실행은 Pages 아티팩트로 올리고, 그 밖의 수동 실행은 일반 아티팩트 `pages-site`로만 남깁니다(배포하지 않음). CI · `pack`과 나란히 돌고, 태그 푸시의 `publish`는 이 잡이 성공해야 실행됩니다          |
| `deploy-pages`    | 정식 태그 푸시, 또는 수동 실행(`deploy_pages` 켬) | `github-pages` environment 로 `actions/deploy-pages@v5`가 사이트를 배포합니다. 태그 푸시는 `pages-site` · `publish`가 성공한 뒤에만 돌고(프리릴리스 태그는 건너뜀), 수동 실행은 `publish`가 건너뛰어진 채 지금 커밋의 사이트를 npm 게시 없이 배포합니다. 어느 쪽이든 `ci`가 성공해야 합니다                                                     |

- `ci.yml`의 `push` 트리거는 브랜치(`branches: ['**']`)만 받습니다. 공식 문서상 `branches`만 정의하면 태그 푸시에는 실행되지 않으므로, 태그 푸시 한 번에 CI 는 `Release` 안에서 한 번만 돕니다. 브랜치 푸시와 PR 의 CI 는 전과 같습니다.
- `ci.yml`의 `concurrency` 그룹은 `ci-${{ github.workflow }}-${{ github.event_name }}-${{ github.ref }}`이고 `cancel-in-progress: true`입니다. 공식 문서는 호출된 워크플로가 `github.workflow`에 호출한 쪽 워크플로 이름을 쓰고 `github` 컨텍스트가 늘 호출한 쪽과 연결된다고 적습니다. 따라서 `Release` 안에서는 태그 푸시 실행이 `ci-Release-push-<ref>`, 수동 실행이 `ci-Release-workflow_dispatch-<ref>`가 되어, 같은 태그에서 수동 실행을 해도 진행 중인 게시 실행의 CI 를 취소하지 않고 브랜치 CI(`ci-CI-push-<ref>`)와도 겹치지 않습니다. 브랜치 푸시와 풀 리퀘스트는 이벤트 이름이 늘 같으므로 묶이는 방식이 전과 같습니다. 실제 값은 첫 실행에서 확인합니다.
- `publish` 잡의 권한은 `contents: read`와 `id-token: write`(provenance 용, 7절)이고 나머지 잡은 `contents: read`뿐입니다. 의존성 설치와 패키지 빌드(`prepack`)는 `id-token` 권한이 없는 `pack` 잡에서만 하고, `publish` 잡은 `actions/download-artifact`로 tarball 만 받아 의존성을 설치하지 않습니다. 그래서 서드파티 설치 스크립트와 빌드 도구는 GitHub OIDC 토큰을 요청할 수 있는 잡에서 돌지 않습니다. 게시 스크립트는 `node_modules` 없이 실행되고(로컬에서 확인, 11절), npm 은 tarball 을 게시할 때 패키지의 lifecycle 스크립트를 실행하지 않습니다(npm `11.20.0` 소스, 디렉터리 게시에서만 실행).
- `publish` 잡은 저장소 전체에 하나인 `concurrency` 그룹 `release-publish`에 `cancel-in-progress: false`를 둡니다. 서로 다른 버전 태그의 게시도 한 번에 하나만 돌고 진행 중인 게시는 취소되지 않습니다. 두 버전의 게시가 섞이면 한 버전이 일부 패키지만 게시된 채 남을 수 있기 때문입니다(npm 은 정식 버전에서 더 높은 버전이 이미 있으면 `latest`를 붙이지 않고 거부합니다, 6절). 공식 문서상 한 그룹에는 실행 중인 잡 하나와 대기 중인 잡 하나만 있을 수 있고, 새 잡이 대기열에 들어오면 이미 대기 중이던 잡은 취소됩니다. 그래서 다음 버전 태그는 앞 `Release`가 끝난 뒤 푸시합니다(4-5절).
- `publish` 잡은 토큰을 받지 않습니다(2026-12-20 전환, 12-6절). npm 이 이 잡의 `id-token: write`로 OIDC 인증을 하고, `actions/setup-node`의 `registry-url`은 레지스트리 주소를 정하는 데만 쓰입니다. 스크립트는 인증 정보를 읽거나 출력하지 않습니다. `NPM_TOKEN`을 쓰는 곳은 수동 워크플로 `npm-deprecate.yml`의 한 단계뿐입니다(10절).
- 태그 삭제도 `push` 이벤트(`deleted: true`)가 됩니다. `check` 잡과 `publish` 잡은 이때 실행하지 않습니다.
- `deploy-pages`는 `pages-site`와 `publish`를 `needs`로 가집니다. 그래서 태그 실행에서 npm 게시가 실패하면 Pages 는 갱신되지 않고(게시한 버전과 설치 스크립트가 어긋나지 않게 하려는 순서), 이미 게시된 버전이라 `publish`가 모두 건너뛰기로 끝나도 성공이면 배포는 이어집니다. 수동 실행의 `publish`는 건너뛰어지므로 `if`가 `!cancelled()`로 시작해 `deploy_pages`를 켠 실행만 배포합니다(식과 설명은 `docs/memory/pages-site.md` 4절). `deploy-pages`의 권한은 `pages: write`와 `id-token: write`이고 `concurrency` 그룹은 `release-pages`(`cancel-in-progress: false`)입니다. Pages 아티팩트(이름 `github-pages`)는 한 실행에서 한 번만 올립니다.
- `publish`는 `pages-site`를 `needs`로 가집니다. 정적 내보내기나 링크 검사가 실패하는 커밋은 npm 에도 게시하지 않아, 게시한 버전과 Pages 의 skills 묶음 · 쇼케이스가 어긋난 채 남지 않습니다. 브랜치 CI 는 `pages:build`를 실행하지 않으므로 쇼케이스 라우트 · 링크 · `next.config.ts`를 바꾼 커밋은 태그 전에 로컬에서 `bun run pages:build`를 실행합니다(`docs/memory/pages-site.md` 4절).
- 처음 한 번은 `deploy-pages`가 실패할 수 있습니다. Pages 가 꺼져 있거나 `github-pages` environment 가 `v*` 태그의 배포를 허용하지 않으면 npm 게시가 끝난 뒤에 이 잡만 멈춥니다. 이때 패키지는 이미 올라간 상태이므로 설정을 고친 뒤 이 잡만 다시 실행합니다(`docs/memory/pages-site.md` 5절). 첫 태그를 푸시하기 전에 Pages 설정을 먼저 끝내 두는 편이 안전합니다.
- Pages 아티팩트의 보관 기간 기본값은 1일입니다(`actions/upload-pages-artifact@v5`의 `action.yml`). 그래서 하루가 지난 뒤에는 `deploy-pages`만 다시 실행하면 아티팩트를 못 찾을 수 있습니다. 이 동작은 입력 기본값에서 도출한 것이고 실행으로 확인하지 못했습니다. 그때는 모든 잡을 다시 실행하거나, npm 게시 없이 태그 시점의 사이트만 다시 배포하는 수동 실행 `gh workflow run release.yml --ref v<버전> -f deploy_pages=true`를 씁니다(`docs/memory/pages-site.md` 4절, 실행으로 확인하지 못함).

## 3. 사용자가 한 번만 하는 일

이 저장소의 스크립트와 워크플로는 npm 계정 작업을 하지 않습니다. 아래는 사용자가 npm 웹사이트, GitHub 웹사이트, 자기 터미널에서 합니다. 토큰 값은 대화, 저장소 파일, 명령 인자에 붙여 넣지 않습니다.

1. **npm 사용자 계정**: 조직을 만들려면 사용자 계정이 먼저 있어야 합니다.
2. **무료 조직 `sharpening` 만들기**: 조직 이름이 곧 스코프(`@sharpening`)입니다. 무료 요금제(`Unlimited public packages`)를 고릅니다. 2026-12-06 조회에서 `sharpening`은 레지스트리에 없는 이름이었고, 실제로 쓸 수 있는지는 조직을 만들 때 정해집니다.
3. **게시용 토큰 발급(granular access token)**: npm 은 2025년 11월부터 granular access token 만 지원하고 classic 토큰은 쓸 수 없습니다. npm 웹사이트의 Access Tokens 화면에서 새 granular access token 을 만듭니다.
    - 패키지 · 스코프 권한: `Read and write (publish and stage)`. `Read and write (stage only)`로는 직접 게시가 되지 않습니다.
    - 대상: `All Packages` 또는 `Only select packages and scopes`에서 `@sharpening` 스코프. 스코프만 고른 토큰으로 아직 없는 새 패키지를 처음 게시할 수 있는지는 npm 문서에서 확인하지 못했습니다. 첫 게시가 권한 오류로 실패하면 `All Packages` 토큰으로 바꿉니다.
    - `Bypass 2FA`: 켭니다. 쓰기 토큰은 기본으로 2단계 인증을 요구하고(체크박스 기본 꺼짐), CI 는 일회용 비밀번호를 입력할 수 없습니다.
    - 만료: GitHub changelog(2025-09-29)는 쓰기 토큰의 기본 만료를 7일, 최대를 90일로 적습니다. npm 토큰 문서에는 최대값이 적혀 있지 않습니다. 다음 릴리스까지 남는 기간으로 정합니다.
    - 허용 IP(CIDR)는 선택 항목이고 이 절차에서는 설정하지 않습니다.
4. **저장소 시크릿 `NPM_TOKEN` 등록**: 둘 중 하나로 합니다.
    - GitHub 웹: 저장소 `B-HS/Sharpening` -> `Settings` -> 사이드바 `Security`의 `Secrets and variables` -> `Actions` -> `Secrets` 탭 -> `New repository secret`, `Name`에 `NPM_TOKEN`, `Secret`에 토큰 값, `Add secret`.
    - 자기 터미널: 저장소 디렉터리에서 `gh secret set NPM_TOKEN`을 실행하고 묻는 입력 칸에 붙여 넣습니다(`--body`를 주지 않으면 표준 입력에서 값을 읽습니다). `--body`로 넘기면 셸 기록에 남으므로 쓰지 않습니다.
5. **토큰 만료 전 교체**: 새 토큰을 3번과 같이 만들고 4번과 같은 이름(`NPM_TOKEN`)으로 다시 등록하면 값이 바뀝니다. 그다음 npm 웹사이트에서 옛 토큰을 삭제합니다. 만료된 토큰으로 태그를 푸시하면 `publish` 잡의 게시 단계가 실패합니다. 시크릿을 바꾼 뒤 다시 실행하는 방법은 9절에 있습니다.

토큰 직접 게시의 앞날: npm 문서는 granular 토큰으로 새 버전을 직접 게시하는 기능을 2027년 1월에 제거한다고 적고, GitHub changelog(2026-09-18)는 2FA 우회 토큰의 직접 게시를 2027년 1월에 제거하는 것을 목표로 한다고 적습니다. 제거되면 이 절차의 토큰 방식은 게시하지 못합니다. 그래서 사용자 결정(두 번째 후속 사용자 결정 1번)은 첫 게시만 이 절의 토큰으로 하고 그 뒤 trusted publishing(OIDC)으로 옮기는 것입니다. 전환 절차와 지금 워크플로가 그대로 쓸 수 있는지는 12절에 있습니다. 위 3 · 4번의 토큰과 시크릿은 첫 게시용입니다.

## 4. 릴리스마다 하는 일

### 4-1. 버전 올림

```bash
bun run release <patch|minor|major|x.y.z>
bun run release <patch|minor|major|x.y.z> --apply
```

- 첫 줄은 dry-run 입니다. 바뀔 `package.json` 6개와 `CHANGELOG.md`에 추가될 섹션을 출력하고 파일을 쓰지 않습니다. 확인한 뒤 `--apply`로 씁니다. 날짜를 지정하려면 `--date=YYYY-MM-DD`를 붙입니다.
- 프리릴리스는 정확한 버전으로 지정합니다(예: `bun run release 1.0.0-rc.1`). 프리릴리스 버전에서는 `patch` · `minor` · `major`를 쓸 수 없습니다.
- `--apply` 뒤 `bun install`을 실행해 `bun.lock`의 워크스페이스 `version` 5곳을 새 버전으로 맞춥니다. `scripts/release.ts`는 `bun.lock`을 고치지 않습니다. 맞추지 않은 상태에서도 `bun install --frozen-lockfile`은 `no changes`와 종료 코드 `0`으로 끝났습니다(2026-12-19, Bun `1.4.5`).
- 버전을 예로 적은 문서를 새 버전으로 고칩니다. 릴리스 스크립트는 이 문서들을 고치지 않습니다. `0.2.0`에서 고친 곳은 `README.md`와 `packages/shadcn/README.md`의 레지스트리 버전 예, `docs/adapters/nextjs-shadcn.md` · `nuxt.md` · `svelte.md` · `react-native-expo.md`의 버전 예와 tarball 파일 이름, `docs/HANDOFF.md`의 tarball 파일 이름, `docs/components/editorial-and-scroll.md`의 `@sharpening/scrollbar-toc` 버전입니다. 루트 `README.md`의 버전 예는 2026-12-20 에 없앴으므로 지금은 고칠 필요가 없습니다.

### 4-2. 생성물과 검증 게이트

- `bun run tokens:build`와 `bun run components:build`를 실행합니다. 컴포넌트 문서의 히스토리는 `CHANGELOG.md`에서 만들어지므로 버전 섹션이 생기면 생성물이 바뀔 수 있습니다.
- 게이트의 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절 4번입니다(`bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`, `bun test`, `bun run build`와 바꾼 대상에 따른 추가 게이트). 컴포넌트 문서 화면의 히스토리가 바뀌므로 화면 변경 게이트(`bun run test:e2e:ci`, darwin 은 `bun run test:e2e`)도 실행합니다.
- 버전을 올리면 시각 스냅샷이 바뀌므로 darwin 에서 기준 이미지를 갱신합니다. `/skills`는 루트 `package.json`의 버전을 세 곳에 그려 올릴 때마다 25장이 바뀌고, 컴포넌트 문서 `3840` 첫 화면은 히스토리 첫 묶음이 `Unreleased`에서 버전 섹션으로 옮겨질 때 바뀝니다. `0.2.0`에서는 37장이었습니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 5절).

### 4-3. 로컬 게시 예행 (토큰 없이)

```bash
bun run pack:packages
bun run publish:packages --git-tag=v<버전>
```

- `pack:packages`는 `dist/packages/`에 `.tgz` 4개를 만듭니다(각 패키지의 `prepack`이 빌드를 먼저 실행합니다). 2026-12-06 기준 파일 수는 `css` 9개, `scrollbar-toc` 17개, `native` 51개, `core` 367개입니다.
- `publish:packages`는 기본이 dry-run 입니다. 버전 점검, tarball 점검, 패키지마다 `npm view`와 `npm publish <tarball> --dry-run`을 실행합니다. 로그인하지 않아도 끝까지 돌고, npm 이 `This command requires you to be logged in ... (dry-run)` 경고를 냅니다(2026-12-06 실행, 네 패키지 모두 `dry-run 통과(게시하지 않음)`). npm CLI 가 필요합니다.

### 4-4. 커밋 · 푸시 · CI

- 버전 변경과 생성물을 커밋하고 `main`에 푸시한 뒤 CI(`.github/workflows/ci.yml`)가 통과하는지 확인합니다. 태그는 CI 가 통과한 그 커밋에 답니다.

### 4-5. 태그 푸시

```bash
git tag v<버전>
git push origin v<버전>
```

- 태그 이름은 `v<버전>`이고 `<버전>`은 `package.json`의 `version`과 같아야 합니다(예: `v0.2.0`, `v1.0.0-rc.1`). 다르면 `check` 잡이 실패하고 아무것도 게시하지 않습니다.
- 태그는 하나씩 푸시합니다. 한 번에 태그를 셋 넘게 푸시하면 GitHub 이 태그 이벤트를 만들지 않습니다(GitHub 문서).
- 다음 버전 태그는 앞 태그의 `Release`가 끝난 뒤 푸시합니다. `publish` 잡은 저장소 전체에서 하나씩만 돌고, 대기 중인 게시 잡은 하나만 남으며 그다음 게시 잡이 들어오면 취소됩니다(2절). 더 높은 버전이 먼저 게시되면 낮은 정식 버전의 게시는 첫 패키지에서 npm 이 거부해 아무것도 올라가지 않습니다(9절 표).
- 태그를 푸시하면 태그 커밋에서 전체 CI 가 한 번 더 돕니다. 2026-12-06 기준 `main`의 CI 는 약 17 ~ 22분 걸렸고, E2E 를 8대로 나눈 2026-12-19 부터 전체 CI 는 약 5분입니다.

### 4-6. Release 실행 확인

- GitHub 의 `Actions` 탭에서 `Release` 실행을 엽니다. 자기 터미널에서는 `gh run list --workflow release.yml`로 실행 번호를 찾고 `gh run watch <run-id>`로 지켜봅니다.
- `check` 뒤에 `ci`(`verify` · `build` · `select` -> `e2e (n)`) · `pack` · `pages-site`가 나란히 돌고, 셋이 모두 성공하면 `publish`가, 그 뒤에 `deploy-pages`가 돕니다. 실행 요약(Summary) 화면에 패키지별 결과 표(게시함 · 이미 게시된 버전이라 건너뜀 · 실패)가 붙습니다.

### 4-7. 게시 뒤 확인

```bash
npm view @sharpening/css@<버전> version
npm view @sharpening/scrollbar-toc@<버전> version
npm view @sharpening/native@<버전> version
npm view @sharpening/core@<버전> version
npm view @sharpening/core@<버전> peerDependencies
npm view @sharpening/css dist-tags
```

- 네 패키지가 모두 버전을 출력하고, `@sharpening/core`의 `peerDependencies`에서 `@sharpening/css` · `@sharpening/scrollbar-toc`가 `workspace:`가 아닌 `^<버전>`인지 봅니다. 정식 버전이면 `dist-tags`의 `latest`, 프리릴리스면 `next`가 그 버전이어야 합니다.
- 레지스트리 CDN 주소가 `200`과 `application/json`으로 응답하는지 봅니다.

```bash
curl -I https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/registry.json
curl -I https://unpkg.com/@sharpening/core@<버전>/dist/r/button.json
```

- 새 Next.js 프로젝트에서 CDN 주소로 레지스트리 설치와 `scrollbar-toc` 아이템 설치를 확인합니다. 항목과 재현 조건은 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-6절 3 · 4번에 있습니다(주소 형식은 `docs/adapters/nextjs-shadcn.md` 1-1절 레지스트리 방식).
- 새 프로젝트에서 npm 설치(`bun add @sharpening/core @sharpening/css @sharpening/scrollbar-toc`)가 되는지 봅니다.
- 쇼케이스와 skills 묶음이 Pages 에 올랐는지는 `docs/memory/pages-site.md` 6절과 `docs/memory/skills-distribution.md` 7절의 확인 항목으로 봅니다(`deploy-pages` 잡 결과, `https://b-hs.github.io/Sharpening/manifest.txt`의 `version=`이 태그 버전인지).

## 5. 첫 릴리스 버전 정하기

이 절의 사실을 보고 사용자가 정합니다.

- 2026-12-19 에 `bun run release minor --apply`로 `package.json` 6개를 `0.2.0`으로 올리고 `[Unreleased]`의 변경을 `## [0.2.0] - 2026-12-19` 섹션으로 옮겼습니다. 첫 태그는 `v0.2.0`입니다. 아래 항목은 올리기 전(`0.1.0`)의 사실과 고른 근거입니다.
- 올리기 전에는 루트 · `packages/*` · `apps/showcase`의 `package.json` 6개가 모두 `0.1.0`이었습니다.
- `CHANGELOG.md`에는 `## [0.1.0] - 2026-12-03` 섹션이 있습니다. 이 날짜는 기준선 작업을 마친 날이고 배포일이 아닙니다(`docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절 3번). 그 뒤의 많은 변경(이름 변경 같은 호환이 깨지는 변경 포함)은 모두 `[Unreleased]`에 있습니다.
- `v0.1.0`을 그대로 푸시하면 패키지에는 `[Unreleased]`의 변경까지 실리지만 `CHANGELOG.md`는 그 변경을 릴리스하지 않은 것으로, `0.1.0`은 2026-12-03 기준선으로 적은 채 남습니다. `publish:packages`는 이때 `주의: CHANGELOG.md 의 [Unreleased] 에 버전으로 옮기지 않은 변경이 있습니다.`를 출력하고 요약에도 적습니다(게시를 막지는 않습니다).
- `bun run release`는 현재 버전보다 큰 버전만 받고, 같은 버전 섹션이 이미 있거나 `[Unreleased]`가 비어 있으면 거부합니다. `[Unreleased]`를 버전 섹션으로 옮기려면 버전을 올려야 합니다. `bun run release minor`는 `0.1.0 -> 0.2.0`과 `## [0.2.0] - <실행한 날짜>`를 계획합니다(2026-12-06 dry-run 출력).
- 추천안은 `bun run release minor`로 다음 마이너 버전(`0.2.0`)을 만들어 첫 태그 `v0.2.0`으로 게시하는 것입니다. 변경 이력과 게시 내용이 맞고 `0.1.0`을 기준선으로 남길 수 있기 때문입니다. 결정은 사용자가 합니다.
- 한 번 게시한 `<패키지>@<버전>`은 다시 쓸 수 없습니다(10절). 버전은 태그 전에 정합니다.

## 6. `bun run publish:packages`가 하는 일

| 실행                                                                  | 모드                                         |
| --------------------------------------------------------------------- | -------------------------------------------- |
| `bun run publish:packages`                                            | dry-run(기본)                                |
| `bun run publish:packages --git-tag=v<버전>`                          | 태그 버전까지 확인하는 dry-run               |
| `bun run publish:packages --check [--git-tag=v<버전>]`                | 버전 점검만(tarball 과 네트워크 안 씀)       |
| `bun run publish:packages --publish --git-tag=v<버전> [--provenance]` | 실제 게시. `Release`의 `publish` 잡만 씁니다 |

- **버전 점검**: `--git-tag`가 있으면 태그가 `v` + SemVer 인지, 루트 · `packages/*` · `apps/*`의 `package.json` 6개가 모두 태그 버전인지 봅니다. 없으면 6개가 서로 같은지만 봅니다. `--publish`는 `--git-tag` 없이 거부합니다.
- **변경 이력 안내**: 게시할 버전 섹션이 `CHANGELOG.md`에 없거나 `[Unreleased]`에 남은 변경이 있으면 `주의:`로 알립니다. 게시를 막지는 않습니다.
- **tarball 점검**: `dist/packages/<스코프 없는 이름>-<버전>.tgz`가 있는지, 그 안의 `package.json` 이름 · 버전이 맞는지, `private`과 `workspace:` 범위가 없는지, `LICENSE`, `README.md`, `files`의 각 항목, `exports`의 각 대상(와일드카드 제외)이 들어 있는지 봅니다. 하나라도 걸리면 아무것도 실행하지 않고 종료 코드 `1`로 끝납니다.
- **순서**: 각 `package.json`의 의존을 읽어 의존하는 패키지를 먼저 게시합니다(`scripts/pack-packages.ts`의 `toPackStages`와 같은 기준). 지금 순서는 `css` -> `scrollbar-toc` -> `native` -> `core`입니다.
- **이미 게시된 버전 건너뛰기**: 패키지마다 `npm view <이름>@<버전> version`을 실행합니다. 종료 코드 `0`과 그 버전 출력이면 건너뜁니다. 종료 코드가 `0`이 아니고 `code E404`이면(버전이 없거나 패키지 자체가 없음) 게시합니다. 그 밖의 결과(네트워크 오류 등)는 실패로 칩니다. npm 자체도 게시 전에 레지스트리의 버전 목록을 보지만, 그 목록에서 프리릴리스와 deprecate 된 버전을 빼고 목록 조회가 실패하면 빈 목록으로 칩니다(npm `11.20.0` 소스). 그래서 프리릴리스가 아니고 deprecate 되지 않은 버전이 이미 있을 때만 dry-run 에서도 `You cannot publish over the previously published versions`로 실패하고, 이미 있는 프리릴리스는 dry-run 에서 걸리지 않습니다. 이미 게시된 버전의 판정은 이 스크립트의 `npm view` 사전 조회에 맡깁니다.
- **명령**: `npm publish ./dist/packages/<파일> --access public`을 인자 배열로 실행합니다(셸을 거치지 않음). 프리릴리스면 `--tag next`를 붙이고, 정식 버전은 `--tag`를 붙이지 않아 npm 기본값 `latest`로 올립니다. `--tag`를 명시하지 않으면 npm 은 더 높은 버전이 이미 있을 때 `Cannot implicitly apply the "latest" tag ...`로 거부하므로 `latest`가 낮은 버전으로 내려가지 않습니다(npm `11.20.0` 소스). npm 은 프리릴리스에 `--tag`가 없으면 `You must specify a tag using --tag when publishing a prerelease version.`으로 거부합니다(실행 확인). `--publish`가 없으면 `--dry-run`을 붙입니다.
- **npm 을 쓰는 이유**: 게시 대상은 `bun pm pack`이 만든 tarball 입니다. tarball 의 `package.json`에서는 `workspace:` 범위가 이미 버전으로 바뀌어 있습니다(`@sharpening/core`의 peer 는 `^<버전>`). `npm publish`는 디렉터리를 대상으로 하면 `workspace:`를 바꾸지 않으므로 tarball 을 올립니다. `bun publish`는 `--provenance`를 거부하고 로그인 없이는 `--dry-run`도 `missing authentication`으로 멈춰, 토큰 없는 수동 실행 확인(8절)에 쓸 수 없습니다.
- **실패 처리**: dry-run 은 실패한 패키지가 있어도 네 패키지를 모두 실행합니다. `--publish`는 첫 실패(조회 실패 포함)에서 멈추고 뒤 패키지는 조회와 게시 없이 `실행하지 않음(앞 패키지 실패)`으로 적습니다. 실패가 하나라도 있으면 종료 코드 `1`입니다. 이 순서 제어(첫 실패에서 멈춤, publish 모드가 아니면 늘 `--dry-run`, 이미 게시된 버전은 `npm publish`를 부르지 않음, 프리릴리스의 `--tag next`)는 `publishTarballs`에 가짜 명령 실행기를 넣는 단위 테스트로 확인합니다. 실제 npm 으로 게시 모드의 실패 경로를 지나간 적은 없습니다.
- **요약**: 끝에 모드, 태그, 버전, dist-tag, 패키지별 결과 표를 Markdown 으로 출력하고, 환경 변수 `GITHUB_STEP_SUMMARY`가 있으면 그 파일에도 덧붙입니다.
- **인증**: 스크립트는 토큰과 npm 설정 파일을 읽지 않습니다. `npm`이 자기 설정(`actions/setup-node`가 만든 `.npmrc`와 `NODE_AUTH_TOKEN`)으로 인증합니다. 외부 명령은 표준 입력을 닫고 실행하므로 npm 이 일회용 비밀번호를 물으면 기다리지 않고 실패합니다.

## 7. provenance

- `publish` 잡은 `npm publish ... --provenance`로 게시합니다. npm 문서의 전제는 지원되는 CI(GitHub Actions)의 클라우드 호스티드 러너, npm `9.5.0` 이상, 워크플로 `id-token: write`, `package.json`의 `repository`가 게시하는 저장소와 대소문자까지 일치, 첫 게시는 `--access public`입니다. 이 저장소는 공개 저장소이고 러너는 `ubuntu-latest`, 네 패키지 `repository.url`은 원격 `B-HS/Sharpening`과 같으며, 스크립트는 항상 `--access public`을 붙입니다. Node `24`의 최신 배포(`v24.23.0`)는 npm `11.21.3`을 담습니다(nodejs.org 배포 목록).
- 토큰 방식과 함께 쓰는 것은 GitHub 문서의 npm 게시 예시(`NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}`와 `npm publish --provenance --access public`)와 같습니다.
- tarball 을 대상으로 한 provenance 는 문서에 없습니다. npm `11.20.0` 소스에서 provenance 의 대상(subject)은 패키지 이름 · 버전과 올리는 tarball 데이터의 `sha512`이고, 디렉터리 게시와 같은 경로를 탑니다. 실제 생성은 첫 태그에서 확인합니다.
- provenance 생성이 실패하면 그 패키지는 올라가지 않습니다(npm `11.20.0` 소스에서 provenance 는 업로드 본문을 만들 때 생성됩니다). 이때는 9절의 "게시 단계 실패(워크플로나 코드를 고쳐야 함)"를 따르고, provenance 없이 게시하기로 하면 `release.yml`의 `--provenance`를 뺍니다.

## 8. 수동 실행으로 확인하기 (게시 없음)

- `release.yml`이 기본 브랜치(`main`)에 들어간 뒤에만 수동 실행할 수 있습니다. GitHub 의 `Actions` -> `Release` -> `Run workflow`에서 브랜치 `main`을 고르거나, 자기 터미널에서 `gh workflow run release.yml --ref main`을 실행합니다. 한 번 실행한 뒤에는 `gh workflow run release.yml --ref v<버전>`처럼 태그에서도 실행할 수 있습니다(GitHub 문서). 태그에서 실행하면 `check` 잡이 태그 버전까지 확인합니다. 수동 실행이 부른 CI 는 태그 푸시 실행의 CI 와 `concurrency` 그룹이 달라(2절), 같은 태그의 게시 실행이 진행 중일 때 수동 실행을 해도 그 실행을 취소하지 않습니다.
- 수동 실행은 게시하지 않습니다. `publish` 잡은 태그 푸시 이벤트에서만 돌고, `publish-dry-run` 잡에는 시크릿과 `id-token` 권한이 없으며 스크립트에 `--publish`를 넘기지 않습니다. 토큰을 쓰지 않으므로 `NPM_TOKEN` 등록 전에도 실행할 수 있습니다(로컬 dry-run 으로 확인했고 원격 실행으로는 아직 확인하지 못했습니다).
- 결과는 실행 요약의 표로 봅니다. 이미 게시된 버전이면 `이미 게시된 버전이라 건너뜀`으로 나오므로, 게시 경로 전체를 다시 보려면 다음 버전으로 올린 커밋에서 실행합니다.
- 수동 실행도 전체 CI 를 돌립니다. E2E 를 8대로 나눈 뒤의 실행 `50489277512`(2026-12-19)는 5분 38초였습니다(나누기 전에는 20분 안팎).

## 9. 실패와 재실행

- **재실행은 안전합니다**: `publish` 잡은 패키지마다 게시 직전에 레지스트리를 조회해 이미 있는 버전을 건너뜁니다. 실패한 실행은 GitHub 의 `Re-run jobs` -> `Re-run failed jobs` 또는 `gh run rerun <run-id> --failed`로 다시 실행합니다. 재실행은 처음 이벤트의 `GITHUB_SHA`와 `GITHUB_REF`를 그대로 쓰고, 처음 실행 뒤 30일 안에만 할 수 있습니다(GitHub 문서). 실패한 `publish` 잡만 다시 실행하면 그 잡은 처음 시도에서 `pack` 잡이 올린 아티팩트 `npm-packages`를 받습니다. GitHub 문서는 다시 실행하지 않은 잡의 출력이 유지된다고만 적고 아티팩트는 언급하지 않아, 앞 시도의 아티팩트를 받을 수 있는지는 확인하지 못했습니다. 아티팩트 받기 단계가 실패하면 모든 잡을 다시 실행합니다(`Re-run all jobs` 또는 `gh run rerun <run-id>`). 이때 `pack` 잡은 같은 이름의 아티팩트를 덮어씁니다(`overwrite: true`). 재실행이 그 사이에 바꾼 시크릿 값을 쓰는지는 GitHub 문서에 없어 확인하지 못했습니다. 시크릿을 바꾼 뒤 재실행이 여전히 인증에 실패하면 같은 커밋에서 태그를 지웠다가 다시 푸시해 새 실행을 만듭니다(이미 올라간 패키지는 건너뜁니다).

| 상황                                             | 결과와 조치                                                                                                                                                                                                                                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check` 실패(태그 형식 오류, 버전 불일치)        | 아무것도 게시하지 않습니다. 잘못 푸시한 태그를 지우고(`git push origin --delete v<버전>`, `git tag -d v<버전>`) 버전 또는 태그 이름을 고쳐 다시 푸시합니다                                                                                                                          |
| `ci` 실패                                        | 아무것도 게시하지 않습니다. 불안정한 실패면 재실행합니다. 코드를 고쳐야 하면 `main`에 고친 커밋을 올린 뒤, 새 버전으로 올리거나 같은 태그를 지우고 고친 커밋에 다시 답니다(게시된 것이 없으므로 같은 버전을 쓸 수 있습니다)                                                         |
| 게시 단계 실패(토큰 없음 · 만료, 권한, 네트워크) | 실패한 패키지와 뒤 패키지는 올라가지 않았습니다. 토큰이 없으면 npm 이 `This command requires you to be logged in`(`ENEEDAUTH`)으로 멈춥니다(npm `11.20.0` 소스). 시크릿을 고친 뒤 재실행하면 이미 올라간 앞 패키지는 건너뜁니다. 조직 권한 오류의 정확한 문구는 확인하지 못했습니다 |
| 게시 단계 실패(워크플로나 코드를 고쳐야 함)      | 이미 올라간 패키지가 없으면 고친 커밋에 같은 태그를 다시 달 수 있습니다. 하나라도 올라갔다면 그 버전은 고칠 수 없으므로 새 버전과 새 태그로 다시 릴리스합니다                                                                                                                       |
| 엉뚱한 커밋에 태그를 달아 게시됨                 | 게시된 버전은 되돌릴 수 없습니다(10절). 고친 내용을 새 버전으로 게시하고, 필요하면 잘못 올린 버전을 deprecate 합니다                                                                                                                                                                |
| 정식 버전인데 더 높은 버전이 이미 있음           | npm 이 `Cannot implicitly apply the "latest" tag ...`로 거부합니다. 옛 버전대의 패치를 따로 게시하는 흐름은 아직 없습니다                                                                                                                                                           |
| `Release`가 실행되지 않음                        | 태그 이름이 `v*.*.*` 모양인지, 한 번에 셋 넘는 태그를 푸시하지 않았는지 봅니다                                                                                                                                                                                                      |

## 10. 되돌리기 제한

- 한 번 쓴 `<패키지>@<버전>` 조합은 unpublish 한 뒤에도 다시 쓸 수 없습니다. 잘못 올렸다면 버전을 올려 다시 게시합니다.
- 게시 뒤 72시간 안에는 다른 공개 패키지가 의존하지 않으면 unpublish 할 수 있습니다. 72시간이 지나면 의존하는 공개 패키지가 없고, 지난주 다운로드가 300 미만이며, 소유자가 한 명일 때만 됩니다(npm unpublish 정책).
- 모든 버전을 지우면(패키지 전체 unpublish 는 `--force`가 필요) 24시간 동안 그 패키지의 새 버전을 올릴 수 없습니다.
- jsDelivr 는 처음 요청된 파일을 영구 저장소에 보관하므로 unpublish 한 뒤에도 같은 주소가 계속 응답할 수 있습니다.
- 사용자에게 쓰지 말라고 알리는 것이 목적이면 unpublish 대신 deprecate 를 씁니다. 형식은 `npm deprecate <패키지>@<버전 또는 범위> "<메시지>"`이고, 메시지에 빈 문자열(`""`)을 주면 해제됩니다.
- 사용 중단 안내는 수동 워크플로 `npm deprecate`(`.github/workflows/npm-deprecate.yml`)로 붙입니다. `gh workflow run npm-deprecate.yml --ref main -f 'package=<패키지>@<버전 또는 범위>' -f 'message=<문구>'`로 실행하고, 문구를 비우면 안내를 지웁니다. `@sharpening` 스코프의 패키지만 받고 `NPM_TOKEN`으로 인증하며, 입력은 환경 변수로만 넘깁니다.
    - 2026-12-19 실행 `50499498032`: `@sharpening/shadcn@*`에 `Renamed to @sharpening/core. Use @sharpening/core instead.`를 붙였습니다. 로그에는 `0.2.0`과 `0.0.0-stage` 두 버전이 찍혔고, `npm view @sharpening/shadcn deprecated`가 그 문구를 출력합니다.
    - 2026-12-20 에 `NPM_TOKEN`을 지웠으므로 지금 이 워크플로는 인증하지 못합니다. 다시 쓸 때는 npm 에서 쓰기 권한 토큰을 새로 발급해 `gh secret set NPM_TOKEN`으로 등록하고 실행한 뒤 `gh secret delete NPM_TOKEN`으로 지웁니다. npm 문서가 OIDC 로 다룬다고 적은 것은 게시와 dist-tag 이고 deprecate 는 적혀 있지 않습니다.

## 11. 확인한 것과 확인하지 못한 것

- 확인한 것(2026-12-06, Bun `1.4.5`, npm `11.20.0`, 사용자 npm 설정을 빈 파일로 대신해 실행): `actionlint` `1.7.12`가 두 워크플로에서 오류 없음, `bun run pack:packages`, `bun run publish:packages`와 `--git-tag=v0.1.0`의 dry-run(네 패키지 `npm view`가 `E404`, `npm publish <tarball> --dry-run` 통과, `GITHUB_STEP_SUMMARY` 파일에 요약 기록), `--check`가 `node_modules` 없이 실행되는 것, `node_modules` 없이 `package.json` · `CHANGELOG.md` · `scripts/`와 tarball 만 둔 사본에서 `--git-tag=v0.1.0` dry-run 이 네 패키지 모두 통과하는 것(`publish` 잡의 실행 조건), 태그 버전이 다를 때(`v0.2.0`) 종료 코드 `1`로 멈추는 것, `--publish`가 `--git-tag` 없이 거부되는 것, npm 설정을 읽지 못해 `npm view`가 실패하면 `레지스트리 조회 실패`와 종료 코드 `1`로 끝나는 것, `publishTarballs`의 순서 제어(6절 실패 처리)를 가짜 명령 실행기로 확인하는 단위 테스트 5건.
- 원격에서 확인한 것(2026-12-06, 게시 없는 수동 실행 `47618910049`, 커밋 `8320c6d`): `workflow_dispatch` 로 `check`(7초) -> `ci / verify` · `ci / e2e`(`workflow_call`, 약 16분) -> `pack`(아티팩트 올리기) -> `publish-dry-run`(아티팩트 받기, 의존성 설치 없이 네 패키지 `npm publish --dry-run` 통과)이 모두 통과했고 `publish` 잡은 건너뛰어졌습니다. 러너는 Ubuntu `26.04.1`, Node `v24.22.3`, npm `11.19.1`입니다(trusted publishing 조건인 npm `11.5.1` 이상 · Node `22.14.0` 이상을 충족). 같은 커밋의 브랜치 푸시 CI(실행 `47618888837`)도 `branches` 트리거로 정상 실행돼 통과했습니다.
- 태그 푸시로 확인한 것(2026-12-19, `v0.2.0` 실행 `50491252438`과 `v0.3.0` 실행 `50494901356`): 태그 트리거와 `check`의 태그 · 버전 확인, 태그 실행이 부른 CI(전체 E2E 8분할), `setup-node`가 만든 `.npmrc`와 `NODE_AUTH_TOKEN`으로 인증한 실제 게시, tarball 대상 provenance 생성(`Signed provenance statement` 로그와 레지스트리의 `https://slsa.dev/provenance/v1` 증명), 조직 `sharpening` 스코프의 새 패키지 첫 게시, 이름을 바꾼 새 패키지(`@sharpening/core`)의 첫 게시, 두 CDN 의 파일 서빙, npm 에서 받는 설치, 태그 실행의 `pages-site` · `deploy-pages`.
- 확인하지 못한 것: 게시 모드의 실패 경로, 재실행에서 앞 시도의 아티팩트를 받는지, 태그 삭제 이벤트 처리, 스코프만 고른 토큰으로 새 패키지를 처음 게시할 수 있는지(쓴 토큰의 대상 범위는 이 저장소에서 알 수 없습니다), shadcn CLI 로 CDN 주소에서 받는 레지스트리 설치, trusted publishing 전환(12절).

## 12. trusted publishing 전환

사용자 결정(두 번째 후속 사용자 결정 1번): 첫 게시만 저장소 시크릿 토큰으로 하고, 그 뒤 trusted publishing(OIDC)으로 옮기며, 옮긴 뒤에는 토큰 시크릿을 지웁니다. 아래 절차는 첫 게시(4-5 · 4-7절)가 끝난 뒤 사용자가 npm 웹사이트와 GitHub 에서 하는 일입니다. 이 저장소의 스크립트와 워크플로는 npm 계정 설정을 바꾸지 않습니다.

### 12-1. 조건 (npm 문서 기준)

- npm CLI `11.5.1` 이상, Node `22.14.0` 이상, GitHub 호스티드 러너(self-hosted 러너는 지원하지 않음), 워크플로의 `id-token: write`(재사용 워크플로를 쓰면 부모 · 자식 모두)가 필요합니다.
- npmjs.com 의 패키지 설정에 GitHub Actions 를 trusted publisher 로 등록합니다. 워크플로 파일 이름은 `.yml`을 포함하고 경로 없이 적으며, 파일은 `.github/workflows/`에 있어야 합니다. 재사용 워크플로 안에서 게시하면 검증은 호출한 쪽 워크플로 이름 기준이라 호출한 쪽 파일 이름을 등록합니다. 이 저장소의 `publish` 잡은 `release.yml` 안에 직접 있으므로 등록할 이름은 `release.yml`입니다.
- `package.json`의 `repository.url`이 GitHub 저장소와 대소문자까지 일치해야 합니다. npm 은 등록할 때 이를 검증하지 않아 게시할 때 오류가 납니다. 네 패키지 모두 `git+https://github.com/B-HS/Sharpening.git`입니다.
- 새 설정은 2일 안에 첫 게시가 성공하지 않으면 만료됩니다. 그래서 등록은 전환을 확인할 다음 버전 태그를 푸시하기 직전에 합니다.
- 토큰 인증과 함께 둘 수 있고 npm CLI 는 OIDC 를 먼저 시도한다고 문서가 적습니다. 공개 저장소의 공개 패키지는 provenance 가 자동으로 만들어집니다.
- 패키지가 먼저 있어야 설정 화면에서 등록할 수 있는지는 문서가 명시하지 않습니다. 그래서 첫 게시는 토큰으로 합니다(사용자 결정과 같은 방향).

### 12-2. 지금 워크플로가 그대로 쓸 수 있는지

- `publish` 잡의 권한은 `contents: read`와 `id-token: write`입니다(`release.yml`). 러너는 `ubuntu-latest`, Node `24`(`NODE_VERSION`)입니다.
- 2026-12-06 수동 실행(실행 `47618910049`)의 `publish-dry-run` 잡 로그에 Node `v24.22.3`, npm `11.19.1`이 찍혔습니다. 두 값 모두 조건(npm `11.5.1` 이상, Node `22.14.0` 이상)을 넘습니다. `publish` 잡은 같은 `actions/setup-node@v7` 설정(Node `24`)을 쓰지만 실제로 실행한 적이 없어 그 잡의 값은 확인하지 못했습니다. 이 잡 안에 `npm --version` 출력 단계가 있으므로 첫 태그 실행에서 볼 수 있습니다.
- 게시 명령은 `bun run publish:packages --publish --provenance`이고 스크립트는 `npm publish ./dist/packages/<파일> --access public`을 부릅니다(6절). 스크립트는 토큰과 npm 설정을 읽지 않고 npm 의 인증에 맡기므로(6절 인증) 전환 때 스크립트를 고칠 필요는 없습니다.
- trusted publisher 설정의 `environment`는 비웁니다. `publish` 잡은 GitHub environment 를 쓰지 않습니다. 같은 파일의 `deploy-pages`는 `github-pages` environment 를 쓰지만 npm 게시와 무관한 별도 잡입니다.
- 확인하지 못한 것: trusted publishing 이 `npm publish <tarball>`(디렉터리가 아닌 tarball 게시)에서도 OIDC 로 인증되는지 문서에 적혀 있지 않고 실행해 보지 못했습니다. 첫 전환 태그 실행이 이를 처음 확인합니다.

### 12-3. 토큰이 없을 때 `publish` 단계가 어떻게 되는지

- `publish` 잡의 게시 단계는 `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}`를 넘깁니다. 시크릿을 지우면 이 값은 빈 문자열이 될 것으로 보이지만 이 점은 확인하지 못했습니다. `actions/setup-node`는 `registry-url`이 있으면 `.npmrc`를 만들고 그 파일이 `NODE_AUTH_TOKEN`을 읽습니다. setup-node 문서는 `registry-url`이 있고 `NODE_AUTH_TOKEN`이 없으면 더미 값 폴백이 빠지고 OIDC 는 영향이 없다고 적습니다.
- 값이 비어 있는 `NODE_AUTH_TOKEN`이 npm 의 OIDC 시도를 막는지는 확인하지 못했습니다. 로컬 npm `11.20.0`에서 `npm config get`으로 토큰 항목을 읽어 보려 했으나 npm 이 이 항목을 보호 항목이라며 읽기를 거부해 값을 볼 수 없었습니다.
- OIDC 도 토큰도 없으면 npm 이 `This command requires you to be logged in`(`ENEEDAUTH`)으로 멈춥니다(npm `11.20.0` 소스, 9절 표). 게시 스크립트는 첫 실패에서 멈추므로 `css`에서 실패하면 아무 패키지도 올라가지 않고, 뒤 패키지는 `실행하지 않음(앞 패키지 실패)`으로 적히며 종료 코드는 `1`입니다(6절). 그러면 `deploy-pages`도 `needs` 때문에 건너뛰어집니다. 설정을 고친 뒤 같은 태그에서 재실행하면 됩니다(9절).
- 그래서 전환이 끝나면 `release.yml`의 게시 단계에서 `env: NODE_AUTH_TOKEN: ...` 줄과 그 위 주석을 지우는 커밋을 따로 만드는 것을 추천합니다(`registry-url`은 남깁니다). 첫 게시가 끝나기 전에는 지우지 않습니다. 이 변경은 워크플로 수정이므로 `docs/ai/HARNESS-CONTRACT.md`의 검증 게이트와 `actionlint`를 거칩니다.

### 12-4. 절차

1. 첫 게시를 토큰으로 끝내고 4-7절의 확인을 마칩니다. 네 패키지가 npm 에 있어야 합니다.
2. 전환을 확인할 다음 버전을 준비합니다(4-1 ~ 4-4절, 커밋과 CI 통과까지). 태그는 아직 푸시하지 않습니다.
3. 패키지 네 개(`@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/native`, `@sharpening/core`) 각각의 npmjs.com 패키지 설정에서 trusted publisher 를 GitHub Actions 로 등록합니다. 소유자 `B-HS`, 저장소 `Sharpening`, 워크플로 파일 이름 `release.yml`, 환경은 비웁니다. 입력 항목의 정확한 화면 문구는 확인하지 못했고 항목 구성은 npm 문서(trusted-publishers)를 따릅니다. 설정 화면(`https://www.npmjs.com/package/<패키지>/access`)에 들어갈 때 npm 이 계정 비밀번호를 다시 묻습니다(2026-12-19 확인).
4. 2일 안에 3번의 다음 버전 태그를 푸시하고 `Release`의 `publish` 잡이 성공하는지 봅니다. 4-7절의 확인도 합니다.
5. 토큰을 지웁니다. GitHub 저장소 시크릿 `NPM_TOKEN`을 지우고(웹은 3절 4번과 같은 화면에서 삭제, 터미널은 `gh secret delete NPM_TOKEN`) npm 웹사이트의 Access Tokens 화면에서 그 토큰을 폐기합니다.
6. 12-3절의 `NODE_AUTH_TOKEN` 줄을 지우는 커밋을 올립니다. 이 뒤 문서의 토큰 설명(3절 3 ~ 5번, 9절 표의 "토큰 없음 · 만료")을 OIDC 기준으로 고칩니다.

### 12-5. 전환 확인의 한계

- 토큰이 남은 채로 4번을 하면 `publish`의 성공만으로는 OIDC 로 인증했는지 알 수 없습니다. npm 이 OIDC 를 먼저 시도한다고 문서가 적지만 OIDC 가 실패했을 때 토큰으로 넘어가는지는 확인하지 못했습니다. provenance 는 토큰 방식에서도 `--provenance`로 만들어지므로 이것으로도 구분되지 않습니다.
- 확실하게 하려면 5번을 4번 앞에 합니다. OIDC 가 통하지 않으면 첫 패키지에서 `ENEEDAUTH`로 멈춰 아무것도 올라가지 않고 같은 태그에서 재실행하면 되므로 비용이 작습니다. 다만 이 경우 실패하면 토큰 없이 다시 첫 게시와 같은 상황이 되어, 되돌리려면 새 토큰을 만들어야 합니다. 어느 순서로 할지는 사용자가 정합니다. 기본 절차는 위 4 -> 5 순서입니다.
- 대안인 staged publishing(`npm stage publish` 뒤 사람이 2단계 인증으로 승인)은 이번에 고르지 않았습니다. 자동 게시가 아니라 승인 단계가 끼기 때문입니다.

### 12-6. 전환 결과 (2026-12-20)

- 사용자가 npmjs.com 에서 네 패키지(`@sharpening/core`, `@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/native`)에 trusted publisher 를 등록했습니다. 값은 Publisher `GitHub Actions`, `B-HS` / `Sharpening`, 워크플로 `release.yml`, Environment name 비움입니다.
- 등록 화면의 `Allowed actions`는 `npm stage publish`를 늘 허용하고 직접 게시와 dist-tag 를 따로 고르게 합니다. 이 저장소는 `npm publish`로 바로 게시하므로 `Allow npm publish`를 켰고 `Allow npm dist-tag`는 켜지 않았습니다(워크플로가 `npm dist-tag` 명령을 쓰지 않음). 화면은 provider 와 필수 칸을 만든 뒤에는 바꿀 수 없고 지우고 다시 만들어야 한다고 안내합니다.
- 확인 방법: 릴리스 커밋 `6616659`에서 `release.yml` 게시 단계의 `env: NODE_AUTH_TOKEN`을 지웠습니다(12-3절의 줄). 저장소 시크릿 `NPM_TOKEN`은 남아 있었지만 게시 단계에 넘어가지 않으므로, 이 실행이 인증할 수 있는 방법은 OIDC 뿐이었습니다(12-5절의 구분 문제를 이 방법으로 피했습니다).
- 결과: 태그 `v0.3.1`의 `Release` 실행 `50503028865`(6분 18초)이 네 패키지를 `0.3.1`로 게시하고 Pages 를 배포했습니다. tarball 을 대상으로 한 `npm publish <tarball> --access public --provenance`가 OIDC 로 인증됐고, 로그에 `Signed provenance statement`와 투명성 로그 주소가 찍혔습니다. `latest`는 네 패키지 모두 `0.3.1`, `@sharpening/core@0.3.1`의 peer 는 `^0.3.1`, Pages `manifest.txt`는 `version=0.3.1`입니다. 이미 있던 패키지라 `latest`가 바뀌기까지는 게시 뒤 약 2분이 걸렸습니다.
- 저장소 시크릿 `NPM_TOKEN`은 2026-12-20 에 지웠습니다(`gh secret delete NPM_TOKEN`, 그 뒤 `gh secret list`가 비어 있음). 남은 것은 npm 웹사이트의 Access Tokens 화면에서 그 토큰을 폐기하는 사용자 작업입니다(만료일 2027-03-19).
- 확인하지 못한 것: 이 설정(`Allow npm dist-tag` 끔)에서 프리릴리스의 `npm publish --tag next`가 되는지.

## 출처

- npm 토큰: https://docs.npmjs.com/about-access-tokens, https://docs.npmjs.com/creating-and-viewing-access-tokens, https://github.blog/changelog/2025-09-29-strengthening-npm-security-important-changes-to-authentication-and-token-management/, https://github.blog/changelog/2025-11-05-npm-security-update-classic-token-creation-disabled-and-granular-token-changes/, https://github.blog/changelog/2026-09-18-stage-only-npm-tokens-for-safer-automation/
- npm provenance · trusted publishing · staged publishing: https://docs.npmjs.com/generating-provenance-statements, https://docs.npmjs.com/trusted-publishers, https://docs.npmjs.com/staged-publishing
- npm 스코프 · 조직: https://docs.npmjs.com/about-scopes, https://docs.npmjs.com/creating-an-organization
- npm 명령: https://docs.npmjs.com/cli/v11/commands/npm-publish, https://docs.npmjs.com/cli/v11/commands/npm-view, https://docs.npmjs.com/cli/v11/commands/npm-deprecate, https://docs.npmjs.com/cli/v11/commands/npm-unpublish
- npm unpublish 정책: https://docs.npmjs.com/policies/unpublish
- GitHub Actions: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax, https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows, https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations, https://docs.github.com/en/actions/tutorials/publish-packages/publish-nodejs-packages, https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets, https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs
- 아티팩트 액션: https://github.com/actions/upload-artifact (`v7.0.2`의 `action.yml`과 `README.md`), https://github.com/actions/download-artifact (`v8.0.2`의 `action.yml`, `v8.0.0` 릴리스 노트)
- GitHub push 이벤트 페이로드(`deleted`): https://docs.github.com/en/webhooks/webhook-events-and-payloads
- `gh secret set --help`, `gh run rerun --help`(로컬 GitHub CLI)
- Node 배포 목록: https://nodejs.org/dist/index.json
- jsDelivr: https://github.com/jsdelivr/jsdelivr/blob/master/README.md
