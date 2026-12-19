# Pages 사이트 운영 (쇼케이스 + skills 묶음)

쇼케이스와 skills 설치 묶음을 GitHub Pages 한 사이트로 올리는 방식입니다. 결정은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`의 세 번째 후속 사용자 결정입니다. skills 묶음 자체(계약, 설치 스크립트, 설치 시험)는 `docs/memory/skills-distribution.md`, 태그 기반 npm 게시는 `docs/memory/npm-publishing.md`가 정본이고 이 문서는 사이트 조립 · 링크 규칙 · 배포 · Pages 설정을 다룹니다. 명령은 모두 저장소 루트에서 실행합니다.

## 1. 사이트 구성과 주소

- 주소는 `https://b-hs.github.io/Sharpening/`입니다. 호스트는 소문자이고 경로 접두어 `/Sharpening`은 `S`가 대문자여야 합니다(경로는 대소문자를 구분합니다).
- 사이트 최상위에 아래 두 묶음이 함께 있습니다.
    - 쇼케이스 정적 내보내기(`apps/showcase`의 `output: 'export'` 결과): `index.html`, `404.html`, `_next/`, 라우트마다 `<경로>.html` · `<경로>.txt` · `<경로>/` 폴더(`/components`, `/components/<slug>`, `/examples/<id>`, `/skills` 등).
    - skills 묶음 파일 5개: `install.sh`, `sharpening-skills.zip`, `sharpening-skills.zip.sha256`, `manifest.txt`, `manifest.json`(계약은 `docs/memory/skills-distribution.md` 2절).
- skills 설치 안내는 쇼케이스 페이지 `/skills`(`https://b-hs.github.io/Sharpening/skills`)가 맡습니다. 묶음 생성기는 안내 페이지(`index.html`)를 더 이상 만들지 않습니다. 설치 명령 `curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh`는 그대로입니다.
- 쇼케이스 라우트 이름을 skills 파일 이름과 겹치게 만들지 않습니다. 같은 이름의 파일이 생기면 `pages:build`가 실패합니다.
- 예전 경로 리다이렉트(`/paas-console` 등 6개, `next.config.ts`의 `redirects`)는 정적 내보내기에서 동작하지 않으므로 Pages 빌드에서는 넣지 않습니다. Pages 사이트에는 예전 경로 주소가 없습니다. 일반 빌드(`bun run build`, `next start`, E2E)에서는 그대로 동작합니다.

## 2. 로컬에서 만들고 확인하는 법

```bash
bun run pages:build
```

`scripts/build-pages-site.ts`가 아래를 차례로 합니다. 결과는 `dist/pages-site/`입니다(`dist`는 git 에 들어가지 않습니다).

1. skills 묶음 파일을 `dist/skills-site/`에 만듭니다(`bun run skills:bundle`과 같은 생성기).
2. `apps/showcase`에서 `bun run build`를 환경 변수 `NEXT_PUBLIC_SHOWCASE_PAGES_BASE_PATH=/Sharpening`으로 실행합니다. 이 변수가 있으면 `next.config.ts`가 `output: 'export'`와 `basePath`를 켭니다. 값은 `/`로 시작하고 `/`로 끝나지 않아야 하며 아니면 빌드가 실패합니다. 변수가 없으면 설정은 예전과 같습니다(`trailingSlash`와 `images`는 어느 쪽에서도 설정하지 않습니다). 1단계 묶음의 커밋과 zip SHA-256 도 `NEXT_PUBLIC_SKILLS_BUNDLE_COMMIT` · `NEXT_PUBLIC_SKILLS_BUNDLE_SHA256`으로 넘겨 `/skills` 페이지의 `무결성 확인 · 직접 받기` 구역에 보여 줍니다(일반 빌드에는 이 두 값이 없어 그 줄을 그리지 않습니다).
3. `apps/showcase/out`(내보내기 결과)과 skills 파일 5개를 비운 `dist/pages-site`로 복사합니다. 이름이 겹치거나 출력 폴더가 소스 폴더이거나 소스 폴더를 포함하면 실패합니다.
4. 사이트를 검사합니다: 필수 파일(`index.html`, `404.html`, skills 파일 5개), `_next/static` 아래 파일 1개 이상, 심볼릭 링크 · 특수 파일 · 숨김 항목 없음, 모든 HTML 의 `href` · `src` · `srcset`(3절의 규칙).

주의할 점은 아래와 같습니다.

- `pages:build`는 `apps/showcase/.next`를 내보내기 빌드로 덮어씁니다. 그 뒤 `next start`나 E2E 전에는 `bun run build`를 다시 실행합니다(Playwright `webServer`는 늘 먼저 빌드하므로 다음 E2E 실행에서 저절로 회복됩니다). E2E 서버(포트 3288)가 떠 있는 동안에는 `pages:build`를 실행하지 않습니다.
- 예전에 `bun run skills:bundle`이 만든 `dist/skills-site/index.html`이 남아 있으면 생성기가 출력 폴더 검사에서 거부합니다. 그 파일을 한 번 지웁니다.
- 내보내기 결과 `apps/showcase/out`은 git 에서 무시됩니다.

사이트를 브라우저로 보려면 GitHub Pages 처럼 응답하는 서버가 필요합니다. 일반 정적 서버는 `/Sharpening` 접두어를 모르고, `/components`를 `components.html`로 풀지 않습니다. 아래는 이 규칙(접두어, 정확한 파일, `.html`, 끝 슬래시는 `index.html`만, 없으면 `404.html`과 `404`)을 따르는 짧은 서버이고, `127.0.0.1`의 빈 포트에만 열립니다. 저장소 밖 임시 폴더에 `serve-pages.ts`로 저장하고 저장소 루트에서 `bun run <경로>/serve-pages.ts`로 실행합니다. 끝나면 프로세스를 종료합니다.

```ts
import { join, normalize } from 'node:path'

const SITE_DIR = join(process.cwd(), 'dist', 'pages-site')
const BASE_PATH = '/Sharpening'

const findFile = async (relativePath: string) => {
    const candidates = relativePath === '' || relativePath.endsWith('/') ? [`${relativePath}index.html`] : [relativePath, `${relativePath}.html`]
    const files = candidates.map((candidate) => Bun.file(join(SITE_DIR, normalize(`/${candidate}`))))
    const existing = await Promise.all(files.map(async (file) => ((await file.exists()) && file.size > 0 ? file : null)))
    return existing.find((file) => file !== null) ?? null
}

const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch: async (request) => {
        const { pathname } = new URL(request.url)
        if (pathname === BASE_PATH) {
            return new Response(null, { status: 301, headers: { location: `${BASE_PATH}/` } })
        }
        const file = pathname.startsWith(`${BASE_PATH}/`) ? await findFile(decodeURIComponent(pathname.slice(BASE_PATH.length + 1))) : null
        if (file) {
            return new Response(file, { headers: { 'content-type': file.type } })
        }
        return new Response(Bun.file(join(SITE_DIR, '404.html')), { status: 404, headers: { 'content-type': 'text/html;charset=utf-8' } })
    },
})

console.log(`${server.url}Sharpening/`)
```

- 이 서버로 `/Sharpening/`, `/Sharpening/components`, `/Sharpening/components/button`, `/Sharpening/skills`, `/Sharpening/install.sh`, `/Sharpening/manifest.txt`가 `200`, `/Sharpening`이 `301`, `/Sharpening/components/`와 없는 경로가 `404`로 응답하는 것을 확인했습니다(2026-12-09, 이 문서의 코드 그대로).
- 브라우저 확인(7절)은 같은 규칙을 지키는 다른 서버(Python)로 했고, 이 문서의 서버는 `curl`로 응답 상태와 `Content-Type`(`components`는 `text/html`, `install.sh`는 `application/x-sh`)만 확인했습니다.
- 설치 스크립트를 이 서버로 시험할 때는 `HOME`과 `--dir`을 임시 폴더로 주고 `--base-url http://127.0.0.1:<포트>/Sharpening/`을 붙입니다(`docs/memory/skills-distribution.md` 4절).

## 3. 내부 링크 규칙

Pages 는 `/Sharpening/` 아래에서 서비스되므로 접두어가 빠진 `/components` 같은 링크는 사이트 밖(`https://b-hs.github.io/components`)을 가리켜 `404`가 됩니다. 접두어가 붙지 않는 링크를 만들지 않는 규칙은 아래와 같습니다.

- 앱 안 이동은 `next/link`에 접두어 없는 절대 경로(`'/skills'`)를 줍니다. Next 가 `basePath`를 붙입니다. `usePathname`은 접두어 없는 경로를 돌려줍니다.
- 일반 `<a>`나 `href` 문자열을 받는 패키지 컴포넌트(`LinkGroup`, `PostCard`, `Markdown` 등)에는 `app` · `widgets` · `features`에서 `` `${SITE_BASE_PATH}/...` ``를 씁니다(`@shared/constants/site-base-path`, 값은 같은 환경 변수에서 오고 일반 빌드에서는 빈 문자열입니다). 예: `widgets/tech-blog`의 작성자 링크.
- 데모 파일(`features/component-demo/*`)은 `@shared/ui/*`와 `@shared/lib/cn`만 가져올 수 있어 `SITE_BASE_PATH`를 쓸 수 없습니다. 그 안의 내부 링크는 `asChild`와 `next/link`를 쓰거나 상대 경로(`link-group-demo`의 `'../components'`)를 씁니다.
- 내부 링크 끝에 `/`를 붙이지 않습니다. Pages 에서 `/Sharpening/components/`는 `404`이고 검사기도 막습니다(`trailingSlash`는 기본값 `false`입니다. `true`로 바꾸면 `usePathname`이 끝 슬래시를 돌려줘 `site-nav` · `component-doc-shell`의 `===` 비교가 깨집니다).
- `404.html`은 어느 경로에서나 열리므로 상대 링크를 쓰지 않습니다.
- 실제 배포 주소를 그대로 쓰는 링크는 허용합니다. `/skills` 페이지의 설치 명령과 파일 링크(`install.sh`, zip, `.sha256`, `manifest.json`)는 로컬 빌드에도 같은 문구(`https://b-hs.github.io/Sharpening/...`)를 쓰고, `pages:build`가 그 파일이 사이트에 있는지 확인합니다.
- 새 라우트를 더하면 설정 없이 `pages:build`가 `<경로>.html` · `<경로>.txt` · `<경로>/`로 내보내고 그 HTML 에 처음부터 들어 있는 링크를 모두 검사합니다. 상단 내비게이션 항목은 `entities/showcase/showcase.constant.ts`의 `SITE_NAV_ITEMS`입니다.
- 열어야 그려지는 내용(헤더 `페이지 예시` 메뉴, `NavigationMenu` 데모의 `제품` · `리소스` 목록, 대화상자처럼 닫혀 있을 때 HTML 에 없는 내용)의 링크는 검사기가 보지 못합니다. 그 안의 내부 링크는 반드시 `next/link`(또는 `SITE_BASE_PATH`)로 쓰고, 그런 곳을 바꾸면 6절의 메뉴 확인을 로컬 사이트에서 합니다. 2026-12-09 에 내보낸 사이트에서 헤더 메뉴를 펼치면 링크 7개가, `NavigationMenu` 데모의 `제품`을 펼치면 `배포 콘솔` 링크가 생기고 모두 `/Sharpening/`으로 시작하는 것을 확인했습니다. 펼치기 전 `skills.html` · `components/navigation-menu.html` · `404.html`에는 `/Sharpening/examples/paas-console` 링크가 없습니다(`index.html`에는 메인의 예시 카드 링크가 있습니다).

검사기가 링크를 판정하는 방식은 아래와 같습니다(`scripts/build-pages-site.ts`, 단위 테스트 `scripts/build-pages-site.test.ts` 17건).

- 인라인 스크립트 안의 URL 은 보지 않고 `HTMLRewriter`로 읽은 `href` · `src` · `srcset`만 봅니다.
- 루트 상대(`/...`), 상대 경로, 호스트가 `b-hs.github.io`인 절대 주소(`https:` · `http:` · `//` 모두)를 내부 링크로 보고 `/Sharpening` 접두어(대소문자 구분)가 있어야 하며 Pages 처럼 정확한 파일 -> `.html` -> 폴더 `index.html` 순으로 사이트 파일에 풀려야 합니다. 끝 슬래시 링크는 `index.html`만 허용합니다.
- 문제는 링크마다 묶어 몇 페이지에서 나왔는지와 함께 출력하고, 하나라도 있으면 실패합니다.

## 4. 배포 흐름

`.github/workflows/release.yml`(`Release`)의 잡 `pages-site`와 `deploy-pages`가 합니다.

| 실행                                       | `publish`                                | 사이트                                                                                                |
| ------------------------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 정식 버전 태그 푸시(`v1.2.3`)              | `pages-site` 성공 뒤 실행, 성공해야 배포 | `pages-site`가 사이트를 만들어 Pages 아티팩트로 올리고, `publish` 성공 뒤 `deploy-pages`가 배포합니다 |
| 프리릴리스 태그(`v1.0.0-rc.1`, 이름에 `-`) | `pages-site` 성공 뒤 실행(`next`로 게시) | 사이트는 만들지만 배포하지 않습니다(Pages 의 skills 묶음이 `latest` 패키지와 어긋나지 않게)           |
| 수동 실행, `deploy_pages` `true`           | 건너뜀(`publish-dry-run`은 늘 실행)      | 이 커밋의 사이트를 npm 게시 없이 배포합니다                                                           |
| 수동 실행, `deploy_pages` `false`(기본값)  | 건너뜀                                   | 사이트를 만들고 일반 아티팩트 `pages-site`로만 남깁니다. 아무것도 배포하지 않습니다                   |

- `pages-site`는 `check` 뒤에 CI · `pack`과 나란히 돌며 `bun install --frozen-lockfile`과 `bun run pages:build`를 실행합니다(제한 20분). Pages 아티팩트(이름 `github-pages`)는 한 실행에 한 번만 올립니다.
- 태그 푸시의 `publish`는 `needs`에 `pages-site`를 둡니다. 정적 내보내기나 링크 검사가 실패하는 커밋은 npm 에도 게시하지 않아, 게시한 버전과 Pages 의 skills 묶음 · 쇼케이스가 어긋난 채 남지 않습니다. 브랜치 CI(`ci.yml`)는 `pages:build`를 실행하지 않으므로 이런 실패는 태그를 푸시한 뒤에 드러납니다. 쇼케이스 라우트 · 링크 · `next.config.ts`를 바꾼 커밋은 태그 전에 로컬에서 `bun run pages:build`를 실행합니다(`docs/ai/HARNESS-CONTRACT.md` 1절 4번).
- `deploy-pages`의 `if`는 `!cancelled()`로 시작합니다. `needs`의 `publish`가 건너뛰어진 수동 실행에서 이 잡이 같이 건너뛰어지지 않게 하기 위해서입니다. 이어서 `ci`와 `pages-site`가 성공이고(2026-12-19 부터 `pages-site`가 CI 를 기다리지 않아 CI 통과를 이 식이 직접 봅니다), (a) 태그 푸시이며 삭제 이벤트가 아니고 태그 이름에 `-`가 없고 `publish`가 성공이거나 (b) 수동 실행이며 `deploy_pages`가 `true`이고 `publish`가 건너뛰어진 경우에만 실행합니다.
- 수동 배포는 `main` 브랜치와 `v*` 태그에서 됩니다. `github-pages` environment 규칙이 이 둘만 허용하므로 다른 브랜치에서 `deploy_pages`를 켜면 environment 보호 규칙으로 막힙니다(GitHub 문서: 규칙은 실행의 `GITHUB_REF`와 대조하고 `Selected branches and tags`는 이름 패턴에 맞는 브랜치와 태그만 배포할 수 있습니다. 실행으로 확인하지 못했습니다). 실행 명령은 아래와 같습니다. 첫 줄은 `main`의 지금 커밋, 둘째 줄은 태그 시점의 사이트를 npm 게시 없이 배포합니다(이 작업에서는 실행하지 않았고, 입력 전달 방식은 실행으로 확인하지 못했습니다).

```bash
gh workflow run release.yml --ref main -f deploy_pages=true
gh workflow run release.yml --ref v<버전> -f deploy_pages=true
```

- 태그 실행에서 npm 게시는 끝났는데 `deploy-pages`만 실패했거나 Pages 아티팩트 보관 기간(기본 1일)이 지나 그 잡만 다시 실행할 수 없으면, 둘째 줄로 같은 태그의 사이트를 다시 만들어 배포합니다. 이 실행의 npm 단계는 `publish-dry-run`(예행)뿐이고 `check`가 태그와 버전 일치를 다시 확인합니다.

- 권한은 `pages: write`와 `id-token: write`, `concurrency` 그룹은 `release-pages`(`cancel-in-progress: false`)입니다. Pages 는 `cache-control: max-age=600`으로 응답하므로 갱신이 보이기까지 최대 10분이 걸릴 수 있습니다.
- `configure-pages`는 쓰지 않습니다(`basePath`를 빌드 환경 변수로 정하기 때문입니다). 크기 한도는 1GB, 배포 제한 시간은 10분이고 지금 사이트는 약 67MB(629개 파일)입니다.
- npm 게시가 실패하면 태그 실행의 Pages 는 갱신되지 않습니다(`docs/memory/npm-publishing.md` 2절). 처음 한 번 `deploy-pages`만 실패하면 설정을 고친 뒤 그 잡만 다시 실행하거나 위의 태그 ref 수동 실행을 씁니다.

## 5. Pages 설정

설정은 2026-12-06 에 메인 세션이 `gh`로 끝냈고 저장소를 새로 만들거나 Pages 를 다시 켤 때만 다시 필요합니다. Pages 는 Actions 방식(`build_type: workflow`)이고, `github-pages` environment 는 `custom_branch_policies: true`에 정책 `main`(branch)과 `v*`(tag) 둘입니다.

```bash
gh api -X POST repos/B-HS/Sharpening/pages -f build_type=workflow
gh api repos/B-HS/Sharpening/environments
gh api repos/B-HS/Sharpening/environments/github-pages/deployment-branch-policies
gh api -X POST repos/B-HS/Sharpening/environments/github-pages/deployment-branch-policies -f name='v*' -f type=tag
```

- 첫 줄은 Pages 를 Actions 방식으로 켭니다(저장소 관리자 계정). 둘째 줄로 `github-pages` environment 가 있는지 보고, 없으면 `gh api -X PUT repos/B-HS/Sharpening/environments/github-pages -F 'deployment_branch_policy[protected_branches]=false' -F 'deployment_branch_policy[custom_branch_policies]=true'`로 만듭니다(태그 규칙은 `custom_branch_policies`가 `true`여야 하고 아니면 `404`). 셋째 줄로 `main` 정책이 있는지 보고 없으면 `-f name=main -f type=branch`로 더합니다.
- `v*`는 Ruby `File.fnmatch` 문법이라 `v0.2.0`과 `v1.0.0-rc.1`에 맞습니다. 이 규칙이 없으면 태그 실행의 `deploy-pages`가 `is not allowed to deploy to github-pages due to environment protection rules`로 막힙니다. 수동 배포는 `main` 규칙(브랜치)과 이 규칙(태그 ref)이 허용합니다.
- Actions 버전은 2026-12-06 에 확인한 최신 메이저입니다(`upload-pages-artifact` v5.0.0, `deploy-pages` v5.0.1).

## 6. 배포 뒤 확인

처음 배포한 뒤(또는 사이트 구성을 바꾼 뒤) 아래를 확인합니다.

```bash
curl -sI https://b-hs.github.io/Sharpening/
curl -sI https://b-hs.github.io/Sharpening/components
curl -sI https://b-hs.github.io/Sharpening/components/button
curl -sI https://b-hs.github.io/Sharpening/skills
curl -sI https://b-hs.github.io/Sharpening/no-such-page
curl -fsS https://b-hs.github.io/Sharpening/manifest.txt
```

- 앞의 넷은 `200`이어야 합니다(`.html` 파일이 확장자 없이 풀리는지). 없는 경로는 `404` 상태와 쇼케이스의 `404` 화면이어야 합니다. `_next/static/` 아래 파일과 `__next.*.txt` 파일이 `200`인지, 브라우저에서 콘솔 오류와 실패한 요청이 없는지, 헤더 내비게이션 이동 뒤 새로고침이 되는지 봅니다.
- 브라우저에서 헤더 `페이지 예시` 메뉴와 `/components/navigation-menu` 데모의 `제품` · `리소스`를 펼쳐 링크가 모두 `/Sharpening/`으로 시작하고 열리는지 봅니다. 이 링크는 펼쳐야 그려져 `pages:build` 검사가 보지 못합니다(3절). 같은 확인을 배포 전 로컬 사이트(2절의 서버)에서도 할 수 있습니다.
- `manifest.txt`의 `version=`과 `commit=`이 배포한 커밋과 맞는지, `/skills` 페이지의 파일 링크 4개가 열리는지 봅니다.
- 임시 `HOME`과 `--dir`로 실제 주소의 `install.sh`를 실행해 설치합니다(`docs/memory/skills-distribution.md` 4절의 명령에서 `--base-url`만 뺍니다).

## 7. 확인한 것

2026-12-09, 로컬 macOS 에서 확인했습니다.

- `bun run pages:build`: `dist/pages-site` 파일 629개(68,922,996바이트), HTML 93개, 내부 참조 9825개 검사에서 문제 0. 일반 `bun run build`는 `basePath ""`와 예전 경로 리다이렉트 6개가 그대로입니다.
- Pages 를 흉내 낸 서버(`/Sharpening` 접두어, `Content-Type` 포함)에서 `curl`로 `/Sharpening`은 `301`, `/Sharpening/`, `/components`, `/components/button`, `/skills`, `install.sh`, `manifest.txt`, zip 은 `200`, 끝 슬래시 경로와 없는 경로는 `404`. Playwright(Chromium)로 23개 경로(메인, `/components`, 컴포넌트 12개, `/examples`와 6개, `/skills`, 없는 경로)를 열어 콘솔 · 페이지 오류 0, 실패한 요청 0, 접두어 없는 링크 0, 렌더링된 내부 링크 95개가 모두 `200`을 확인했습니다. 헤더 이동은 전체 새로고침 없이 되고 새로고침 뒤에도 `200`입니다. 없는 경로는 쇼케이스 `404` 화면입니다.
- 링크를 접두어와 맞춘 곳: `tech-blog` 작성자 링크, `breadcrumb-demo` 두 링크, `link-group-demo`의 `'../components'`, `paginator-demo`의 `getHref`(원래 존재하지 않는 `/docs/articles?page=N`이었고 지금은 `?page=N`).
- 흉내 서버에서 내려받은 `install.sh`는 저장소의 `distribution/install.sh`와 바이트가 같고(`cmp`), 임시 `HOME`과 `--dir`로 `--yes --tools claude,gemini` 설치(108개 파일)와 `curl | sh -s -- --list`가 통과했습니다.
- 단위 테스트 517건 통과(독립 검토 반영 뒤 518건). macOS 전체 E2E(`bun run test:e2e`)는 2600건 통과, 46건 실패이고 실패는 모두 `modal-layout-stability.e2e.ts`의 첫 전제 단언(네이티브 스크롤바 폭이 `0`보다 커야 함)입니다. 앱 없는 빈 페이지에서도 `0`이어서 이 세션의 오버레이 스크롤바 환경 때문으로 보며 이 환경에서는 확인하지 못했습니다(클래식 스크롤바 환경이나 Linux CI 에서 다시 실행해야 합니다). `/skills` 전용 스펙 6건은 통과했습니다.
- 다른 사이트의 실제 GitHub Pages(Actions 배포, `build_type: workflow`인 `brainlife.github.io/docs-next`)에서 Next 16 내보내기의 `X.html`과 같은 이름의 `X/` 폴더가 함께 있을 때 `/X`는 `200`, `/X/`는 `404`, `_next/static`은 `200`, 없는 경로는 그 사이트의 `404` 페이지인 것을 `curl`로 확인했습니다. 이 사이트 자체가 아니라 다른 사이트의 증거입니다.
- 워크플로 `actionlint` `1.7.12` 통과, 여러 줄 `if`가 접힌 스칼라로 읽혀 한 줄 식이 되는 것을 `Bun.YAML.parse`로 확인했습니다.
- 독립 검토 반영 뒤 다시 만든 사이트(파일 629개, HTML 93개, 내부 참조 9825개, 문제 0)를 같은 흉내 서버로 띄워 Playwright 로 확인했습니다. 헤더 `페이지 예시` 메뉴의 링크 7개, `NavigationMenu` 데모 `제품` 4개 · `리소스` 2개가 모두 `/Sharpening/`으로 시작하고 `200`입니다. `/skills`의 `무결성 확인 · 직접 받기` 구역은 `380` · `1440`에서 커밋과 zip SHA-256 을 `manifest.txt`와 같은 값으로 보여 주고 문서 · 구역 넘침이 없습니다(SHA-256 은 `380`에서 두 줄로 접힘). 콘솔 오류, 실패한 요청, `400` 이상 응답은 없었습니다.

## 8. 확인하지 못한 것

- 첫 배포(2026-12-09, 커밋 `4f09b9e`, 수동 실행 `48172202160`, `deploy_pages=true`)에서 확인한 것: `check` · `ci / verify` · `ci / e2e` · `pages-site` · `pack` · `publish-dry-run` · `deploy-pages`가 통과했고 `publish`는 건너뛰어졌습니다(`gh workflow run ... -f deploy_pages=true`로 불리언 입력이 전달됨). 실제 주소에서 `/`, `/components`, `/components/button`, `/examples`, `/examples/paas-console`, `/skills`가 확장자 없이 `200`, 없는 경로는 `404` 상태와 쇼케이스 404 화면, skills 파일 5개가 `200`(`install.sh`는 `application/x-sh`, zip 은 `application/x-zip-compressed`)이고 받은 zip 의 SHA-256 이 `.sha256` · `manifest.txt`와 같았습니다. 실제 `install.sh`로 임시 폴더에 Claude Code · Gemini CLI 경로 skill 6개를 설치했습니다. Playwright 로 첫 화면 -> `Skills 설치` -> `/skills`, `/examples` -> 예시 페이지와 뒤로 가기를 거쳤고 콘솔 오류 · 실패한 요청 `0`, `380px` `/skills` 가로 넘침 `0`이었습니다.
- 태그 푸시로 시작하는 `deploy-pages`는 아직 실행한 적이 없습니다. 확인하지 못한 것: `push`에서 `inputs.deploy_pages`가 거짓으로 평가되는지, `page_url` 출력, 수동 배포를 `main`이 아닌 브랜치에서 했을 때 environment 규칙이 막는 것과 태그 ref(`--ref v<버전>`) 수동 실행의 배포가 허용되는 것(규칙 문서 기준의 추론), 태그 푸시에서 `publish`가 `pages-site`를 기다리는 순서.
- 브라우저가 사이트 밖 `https://b-hs.github.io/favicon.ico`를 요청할 수 있습니다. 파비콘이 없고 로컬 헤드리스 Chromium 은 요청하지 않았습니다.
- CI 에서 `pages-site` 잡의 소요 시간(로컬 `next build` 포함). 크기는 로컬 67MB 로 한도 1GB 아래입니다.
- 시각 스냅샷은 기준 이미지가 없는 Linux 에서 확인하지 못했고 darwin 에서만 확인했습니다(`/skills` 기준 이미지 25장 포함).
- Linux(Noto Sans CJK KR)에서 `640` · `768` 폭 헤더의 `Skills 설치` 셀 여유는 재지 않았습니다(macOS 실측 `640`에서 `184px`, `768`에서 가장 좁은 경우 `86px`).
- `sha256sum -c sharpening-skills.zip.sha256`을 Linux 에서 실행하지 않았습니다(macOS 의 `sha256sum`과 `shasum -a 256 -c`는 통과).

## 출처

- GitHub Pages 사용자 정의 워크플로와 한도: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages, https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://github.com/actions/upload-pages-artifact, https://github.com/actions/deploy-pages
- environment 의 배포 브랜치 · 태그 규칙: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
