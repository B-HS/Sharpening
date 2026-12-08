# skills 배포 (GitHub Pages 설치 묶음)

다른 프로젝트에서 Sharpening 을 쓰는 사용자에게 AI 코딩 도구용 skills 를 나눠 주는 방식입니다. 결정은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`의 두 번째 후속 사용자 결정 2 ~ 5번입니다. skills 를 `.zip` 묶음과 설치 스크립트(`.sh`)로 GitHub Pages 에 올리고, 사용자가 터미널에서 설치 스크립트를 실행해 설치합니다. 설치 화면은 대화형 TUI 입니다. 이 저장소 안에서 쓰는 skills 4개(`.claude/skills`)는 별개이며 이 문서의 대상이 아닙니다(`docs/ai/HARNESS-CONTRACT.md` 3절). 명령은 모두 저장소 루트에서 실행합니다.

설치 안내 페이지는 쇼케이스의 `/skills`(`https://b-hs.github.io/Sharpening/skills`)이고, 묶음 파일은 쇼케이스 정적 내보내기와 같은 사이트의 최상위에 올라갑니다(2026-12-09 사용자 결정, 사이트 조립 · 링크 규칙 · 배포 흐름 · Pages 설정은 `docs/memory/pages-site.md`).

## 1. 무엇을 어디에 배포하는가

- 주소는 `https://b-hs.github.io/Sharpening/`입니다. 호스트(`b-hs.github.io`)는 소문자이고 경로의 `Sharpening`은 `S`가 대문자여야 합니다(같은 소유자의 다른 저장소 `Breaktime`에서 `/breaktime/`이 `404`, 호스트는 대소문자 무관인 것을 확인했습니다).
- 설치 명령은 `curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh`입니다. 터미널에서 대화형 화면이 열립니다.
- 사용자용 skills 는 3개입니다. 이름은 저장소 skills 4개(`sharpening-design`, `sharpening-review`, `sharpening-extend`, `sharpening-verify`)와 겹치지 않습니다.

| skill                  | 하는 일                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `sharpening-setup`     | 다른 프로젝트에 패키지를 설치하고 설정합니다(타깃 판별, npm 또는 shadcn 레지스트리, CSS import) |
| `sharpening-ui`        | 사용자 프로젝트에서 규칙대로 화면 · 위젯을 만들거나 모양 · 배치를 고칩니다                      |
| `sharpening-ui-review` | 사용자 프로젝트의 화면 코드를 규칙에 대조해 위반을 보고합니다(기본은 읽기 전용)                 |

- skill 마다 그 skill 이 읽는 규칙 · 컴포넌트 · 패턴 · 어댑터 문서의 사본이 `references/` 아래에 같이 들어갑니다. 각 skill 폴더는 그것만 복사해도 동작해야 합니다.
- 운영 문서(`docs/PROCESS.md`, `docs/HANDOFF.md`, `docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/history`, `docs/quality-assurance`, `docs/memory`)는 묶음에 넣지 않습니다. 사본 안에서 이 문서들이나 `docs/llms.txt`, `docs/foundations/PROVENANCE.md`, 패키지 README 를 가리키는 곳은 묶음에서 끊기고, 각 skill 은 이런 경로를 원본 저장소(`https://github.com/B-HS/Sharpening`)에서 보도록 안내합니다.

## 2. 묶음 계약

`bun run skills:bundle`이 `dist/skills-site/`에 아래 5개 파일을 만듭니다(`dist`는 git 에 들어가지 않습니다). Pages 에는 `bun run pages:build`가 이 5개 파일을 쇼케이스 내보내기 결과와 합쳐 올립니다(`docs/memory/pages-site.md`). 생성기는 안내 페이지를 만들지 않습니다.

| 파일                           | 내용                                                                                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `install.sh`                   | `distribution/install.sh`와 같은 바이트                                                                                                            |
| `sharpening-skills.zip`        | 최상위 폴더 `sharpening-skills/` 안에 `manifest.txt`, `manifest.json`, `skills/<skill>/SKILL.md`, `skills/<skill>/references/<저장소 경로 그대로>` |
| `sharpening-skills.zip.sha256` | `<64자 소문자 hex>  sharpening-skills.zip` 한 줄(`sha256sum` 형식)                                                                                 |
| `manifest.txt`                 | 설치 스크립트가 읽는 줄 단위 `key=value`                                                                                                           |
| `manifest.json`                | `manifest.txt`와 같은 정보(`format`, `name`, `version`, `commit`, `zip`{`file`, `sha256`, `bytes`}, `skills`[{`name`, `title`, `summary`}])        |

`manifest.txt`의 줄은 아래 순서이고 값에 줄바꿈이 없습니다.

```text
format=1
name=sharpening-skills
version=<루트 package.json 의 version>
commit=<빌드한 커밋 sha 40자, 알 수 없으면 unknown>
zip=sharpening-skills.zip
sha256=<zip 의 sha256 소문자 hex>
bytes=<zip 바이트 수>
skill=<name><TAB><title><TAB><summary>
```

- `skill=` 줄은 `skills.json` 순서대로 skill 마다 한 줄입니다. 이 순서가 설치 화면의 순서입니다.
- zip 안의 `manifest.txt` · `manifest.json`에는 zip 자신의 `sha256` · `bytes`가 없습니다(자기 참조가 불가능하기 때문). 나머지 키는 같습니다.
- 커밋은 환경 변수 `GITHUB_SHA`, 없으면 `git rev-parse HEAD`에서 읽고 40자 hex 가 아니면 `unknown`입니다.
- zip 은 `node:zlib`의 `crc32`와 `deflateRawSync`로 직접 씁니다. 항목은 경로 사전순, 디렉터리 항목 없음, 수정 시각 `1980-01-01 00:00`, 유닉스 모드 `0644`, UTF-8 플래그로 고정해서 같은 입력이면 같은 바이트가 나옵니다. Bun `1.4.5`의 `Bun.Archive`는 zip 을 쓰지 못하고(tar 가 나옴), `zip` 명령은 파일 수정 시각 · 시간대 · 파일 모드에 따라 바이트가 달라지기 때문입니다. deflate 출력은 zlib 구현에 의존하므로 같은 바이트라는 보장은 같은 Bun 버전 안에서만 확인했습니다.
- 체크섬은 같은 출처에서 받으므로 전송 오류와 캐시 불일치를 잡는 용도이고 공급망 보호(서명)가 아닙니다. 쇼케이스 `/skills` 페이지에도 그렇게 적혀 있습니다.

## 3. 원본 배치와 skill · 문서를 고치는 법

| 경로                                                                              | 내용                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `distribution/skills/<skill>/SKILL.md`                                            | 사용자용 skill 원본. 한국어 합니다체                                                                                                                                                                                                                                                              |
| `distribution/skills/skills.json`                                                 | `{"skills":[{"name","title","summary","references":["docs/...md", ...]}]}`. title · summary 는 영어                                                                                                                                                                                               |
| `distribution/install.sh`                                                         | 설치 스크립트(POSIX sh, 영어 TUI)                                                                                                                                                                                                                                                                 |
| `apps/showcase/src/app/skills/page.tsx` · `widgets/skills-guide/skills-guide.tsx` | 쇼케이스 설치 안내 페이지 `/skills`(한국어)                                                                                                                                                                                                                                                       |
| `apps/showcase/src/entities/skills-bundle/skills-bundle.constant.ts`              | 페이지가 빌드 때 읽는 루트 `package.json`의 `version`과 `skills.json`의 name · title · summary · references 개수(쇼케이스 `tsconfig` alias `@shared/repo/package.json` · `@shared/repo/distribution/skills/skills.json`), 배포 주소의 파일 4개, Pages 빌드에서만 채워지는 묶음 커밋 · zip SHA-256 |
| `scripts/build-skills-bundle.ts`                                                  | 생성기. 단위 테스트는 `scripts/build-skills-bundle.test.ts`                                                                                                                                                                                                                                       |
| `scripts/skills-installer.test.ts`                                                | 설치 스크립트 실행 테스트(셸 3종, 로컬 서버, 의사 터미널로 대화형 화면 구동)                                                                                                                                                                                                                      |

사용자용 skill 은 `scripts/skills.test.ts`가 아니라 생성기가 검사합니다(`skills.test.ts`는 `.claude/skills`만 봅니다). 하나라도 어긋나면 생성기가 모든 문제를 모아 한 번에 실패하고 아무것도 쓰지 않습니다.

- `skills.json`: 허용된 키만, 비어 있지 않음, 이름 중복 없음, `name`은 `^[a-z0-9]+(-[a-z0-9]+)*$`이고 64자 이하, `title` · `summary`는 비어 있지 않고 앞뒤 공백과 제어 문자가 없음, `references`는 저장소 루트 기준 안전한 파일 경로(디렉터리 · 중복 불가)이고 모두 실제로 있어야 합니다.
- skill 폴더: `skills.json`에 있는 이름마다 폴더가 있고 `SKILL.md` 하나만 들어 있어야 합니다(숨김 파일 제외). 목록에 없는 폴더, `SKILL.md` 밖의 다른 파일은 오류입니다(묶음에서 조용히 빠지는 것을 막기 위해서입니다).
- frontmatter 는 `scripts/skills.test.ts`와 같은 기준입니다: `name` · `description` 두 필드만, `name`은 폴더 이름과 같음, `description` 1 ~ 1024자에 `: ` · 꺾쇠 · YAML 지시 문자 시작 없음, 본문 500줄 미만, 도구 전용 문법 없음(상세는 `docs/ai/HARNESS-CONTRACT.md` 3.3절).
- 본문이 가리키는 `references/...` 경로는 그 skill 의 `references` 목록에 모두 있어야 합니다. 자리표시(`<name>`)로 잘린 경로는 디렉터리 접두사로 보고 목록의 어떤 항목이 그 접두사로 시작하면 통과합니다. 목록의 모든 항목이 본문에 쓰이는지는 생성기가 검사하지 않습니다.
- 버전은 SemVer 여야 합니다.

고치는 방법은 아래와 같습니다.

1. skill 본문을 고칠 때는 `distribution/skills/<skill>/SKILL.md`만 고칩니다. 본문에서 문서를 가리킬 때는 저장소 경로를 `references/<저장소 경로>` 형태로 적고(예: `references/docs/ai/RULES.md`), 모든 skill 이 "사본 안의 `docs/...` 경로는 skill 폴더의 `references/` 아래 같은 경로에 있다"는 규칙 한 줄을 1절에 둡니다.
2. 새 문서를 읽게 하려면 `skills.json`의 그 skill `references`에 저장소 경로를 더합니다. 사본은 저장소 파일을 그대로 복사하므로 원본 문서를 고치면 다음 묶음부터 바뀝니다.
3. skill 을 더하거나 이름을 바꾸면 폴더, `skills.json` 항목(순서가 설치 화면 순서), 이 문서 1절 표(쇼케이스 `/skills`의 skill 목록과 개수는 `skills.json`에서 빌드 때 읽으므로 따로 고치지 않습니다), `docs/ai/HARNESS-CONTRACT.md` 3.4절, `README.md`의 skills 절을 함께 고칩니다. 설치 스크립트 테스트(`scripts/skills-installer.test.ts`)는 자체 시험용 묶음을 만들어 쓰므로 실제 skill 이름과 무관합니다.
4. 저장소 skills 4개의 이름과 겹치게 만들지 않습니다.
5. 설치 스크립트의 옵션 · 설치 위치 · 화면 단계를 바꾸면 쇼케이스 `/skills`(`widgets/skills-guide/skills-guide.tsx`의 옵션 표 · 설치 위치 표 · 설치 화면 단계)와 `README.md`의 skills 절을 함께 고칩니다. 이 부분은 `install.sh`에서 읽어 오지 않고 손으로 적은 문구입니다.
6. 고친 뒤 `bun run skills:bundle`과 `bun test scripts/build-skills-bundle.test.ts`를 실행합니다(4절). 안내 페이지를 고쳤으면 `bun run pages:build`도 실행합니다.

## 4. 로컬에서 묶음을 만들고 설치를 시험하는 법

사용자의 실제 홈 디렉터리와 전역 설정을 건드리지 않도록 설치 시험은 항상 `HOME`과 `--dir`을 임시 폴더로 바꿔 실행합니다.

```bash
bun run skills:bundle
bun run skills:bundle --out-dir=<출력 폴더>
```

- 기본 출력은 `dist/skills-site/`입니다. `--out-dir`을 주면 그 폴더에 씁니다. 생성기는 쓰기 전에 출력 폴더를 비우는데, 그 폴더가 저장소 루트이거나 그 상위이거나, 묶음 원본 폴더 `distribution/` 안이거나(`distribution/install.sh` 같은 원본이 지워지지 않게), 위 5개 파일 말고 다른 파일이 있으면 거부합니다(예전 생성기가 만든 `index.html`이 남아 있으면 그 파일을 한 번 지웁니다). 검증이 실패하면 이전 산출물도 남기지 않습니다(오래된 파일이 실수로 올라가지 않게).
- 끝에 버전, 커밋, zip 의 바이트 수와 sha256, skill 별 references 수를 요약해 출력합니다.

설치를 시험합니다. 서버는 `127.0.0.1`의 빈 포트에만 띄우고 끝나면 종료합니다. 기본 주소가 아닌 `http` 주소는 `127.0.0.1`과 `localhost`만 허용됩니다.

```bash
python3 -I -u -m http.server 0 --bind 127.0.0.1 --directory dist/skills-site
```

- 서버가 출력한 포트를 `<포트>`로 쓰고, 다른 터미널에서 실행합니다.

```bash
TMP_HOME="$(mktemp -d)"
TMP_PROJECT="$(mktemp -d)"
HOME="$TMP_HOME" sh distribution/install.sh --yes --tools claude,gemini --dir "$TMP_PROJECT" --base-url http://127.0.0.1:<포트>
HOME="$TMP_HOME" sh distribution/install.sh --list --base-url http://127.0.0.1:<포트>
HOME="$TMP_HOME" sh distribution/install.sh --uninstall --yes --dir "$TMP_PROJECT" --base-url http://127.0.0.1:<포트>
```

- 끝나면 서버 프로세스를 종료하고 임시 폴더를 지웁니다.
- 대화형 화면을 시험하려면 위 명령에서 `--yes`를 빼고 실제 터미널에서 실행합니다. 자동 확인은 `scripts/skills-installer.test.ts`의 '대화형 화면(pty)' 묶음이 합니다. `python3 -I`의 `pty` 모듈로 의사 터미널을 만들고, 설치 스크립트를 파이프로 넘겨(`curl | sh`와 같은 모양) 단계 제목이 나올 때마다 키를 보냅니다. 끝난 뒤 터미널 설정(`termios`, macOS 커널이 붙이는 `PENDIN` 비트는 빼고 비교), 커서 표시, 자동 줄바꿈 복원, 임시 폴더 정리를 확인합니다. `python3`가 없으면 이 묶음만 건너뜁니다.
- 스크립트를 고쳤다면 `shellcheck -s sh distribution/install.sh`(경고 0), `/bin/dash`와 `/bin/sh`로 실행, `bun test scripts/skills-installer.test.ts`를 실행합니다. macOS 의 `/bin/sh`는 bash 3.2 의 sh 모드라 bash 확장을 조용히 허용하므로 `/bin/dash`로도 반드시 돌립니다. 셸 코드는 `printf`만 쓰고(`echo -e` 금지), ESC 는 8진 이스케이프(`\033`)로만 쓰며(`\e`와 `\x1b`는 dash 에서 해석되지 않음), `local` · `$'..'` · 배열 · `[[ ]]` · `${v:0:1}` · `${v//}` · `pipefail` · `read -n` · `==`를 쓰지 않습니다. `case` 패턴은 `(패턴)` 형태로 씁니다(bash 3.2 sh 모드가 `$(case ... esac)` 안의 여는 괄호 없는 패턴에서 구문 오류를 냅니다).
- 확인 명령 정리: `bun run format:check`, `bun run verify`, `bun test`, `bun run components:build -- --check`와 `actionlint`(워크플로를 고쳤을 때)입니다.

## 5. 설치 스크립트의 옵션과 설치 위치

`install.sh --help`의 내용과 같습니다. 화면 문구는 영어입니다.

```text
sh install.sh [options]
curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh -s -- [options]
```

| 옵션               | 설명                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `-y`, `--yes`      | 질문 없이 설치. 기본값은 프로젝트 범위, 이 컴퓨터에서 찾은 도구(없으면 Claude Code), 모든 skill |
| `--scope <scope>`  | `project`(기본) 또는 `user`                                                                     |
| `--dir <path>`     | `project` 범위의 프로젝트 폴더. 기본은 현재 폴더                                                |
| `--tools <list>`   | 쉼표로 구분한 `claude`, `opencode`, `gemini`                                                    |
| `--skills <list>`  | 쉼표로 구분한 skill 이름(`--list`로 확인)                                                       |
| `--force`          | 이 설치 스크립트가 만들지 않은 skill 폴더도 교체                                                |
| `--uninstall`      | 이 설치 스크립트가 만든 skill 폴더만 제거                                                       |
| `--list`           | 받을 수 있는 skill 과 묶음 버전 출력                                                            |
| `--base-url <url>` | 다른 주소에서 받기. 환경 변수 `SHARPENING_SKILLS_BASE_URL`도 같음(끝 슬래시 유무 모두 받음)     |
| `--no-color`       | 색을 끔. `NO_COLOR`가 비어 있지 않아도 끔                                                       |
| `--version`, `-h`  | 묶음 버전, 도움말                                                                               |

`--opt=value` 형식도 받습니다. 알 수 없는 옵션, 옵션 해석 단계에서 걸리는 형식이 잘못된 값(`--scope everywhere`, `--tools claude,vim`, 허용되지 않은 `--base-url` 등), 터미널이 없는데 `--yes`도 없는 실행, `--uninstall`과 `--force`를 함께 준 경우는 사용법을 출력하고 종료 코드 `2`로 끝납니다. manifest 에 없는 skill 이름(`--skills nope`)과 없는 폴더(`--dir /nonexistent`)는 받은 묶음과 파일 시스템을 본 뒤에야 알 수 있으므로 사용법 없이 오류만 출력하고 종료 코드 `1`로 끝납니다.

설치 위치는 도구와 범위로 정해집니다. 도구가 skill 폴더를 심볼릭 링크로 따라가는지 확인하지 못했으므로 항상 실제 복사입니다.

| 도구        | 프로젝트 범위(`--dir` 아래) | 사용자 범위        |
| ----------- | --------------------------- | ------------------ |
| Claude Code | `.claude/skills`            | `~/.claude/skills` |
| Gemini CLI  | `.agents/skills`            | `~/.agents/skills` |
| OpenCode    | 아래 설명                   | 아래 설명          |

- OpenCode 는 Claude Code 와 Gemini CLI 의 경로를 둘 다 읽으므로(앞 조사: OpenCode `2.4.3`) 둘 중 하나라도 고르면 OpenCode 용 폴더를 따로 만들지 않습니다. OpenCode 만 고르면 프로젝트는 `.opencode/skills`, 사용자는 `~/.config/opencode/skills`에 설치합니다.
- 같은 실제 경로로 이어진 폴더(심볼릭 링크로 연결된 `.agents/skills` 등)는 하나로 합칩니다.
- `OPENCODE_DISABLE_PROJECT_CONFIG=1`이면 OpenCode 가 프로젝트 skills 를 읽지 않습니다. 설치 화면이 이를 경고합니다.
- Gemini CLI 는 폴더 신뢰 기능을 켜면 신뢰한 폴더에서만 작업 공간 skills 를 읽습니다. 설치 화면이 이를 안내합니다. Gemini CLI 는 이 컴퓨터에 설치돼 있지 않아 실제 인식은 확인하지 못했습니다(문서와 소스 `v0.72.0` 기준).

TUI 의 흐름은 머리말(이름, 버전, 커밋 7자, 받는 주소) 다음에 4단계(`Step 1 of 4` 범위, `Step 2 of 4` 도구, `Step 3 of 4` skill, `Step 4 of 4` 검토)이고, 마지막 검토 화면에서 `install` · `update 0.1.0 -> 0.2.0` · `reinstall` · `replace` · `skip` 상태를 보여 주고 `Y/n`으로 확정합니다. 대화형 제거(`--uninstall`)는 2단계이고 범위 화면에서 `Where should the skills be removed from?`이라고 묻습니다. 키는 방향키(`ESC [`와 `ESC O` 형식 모두) 또는 `k`/`j`, 스페이스(선택), `a`(전체 선택 · 해제), 엔터, `q` · `Esc`(취소), `Ctrl-C`, `Ctrl-\`입니다. 색은 `NO_COLOR`, `--no-color`, `TERM=dumb`이면 끄고, `TERM=dumb`이면 이스케이프 없이 줄 단위 `Y/n`만 묻습니다. 박스 문자와 이모지는 쓰지 않습니다.

좁거나 낮은 터미널에서는 아래처럼 그립니다. 터미널 크기는 메뉴를 다시 그릴 때마다 `stty size`로 다시 읽습니다.

- 메뉴 블록이 터미널 행 수보다 길면 질문 줄, 빈 줄, 커서가 놓인 skill 의 요약, 보조 안내를 빼고 단계 제목 · 항목 · 경고 · 키 안내만 그립니다. 그래도 넘치면 커서를 올리지 않고 아래에 새로 그립니다(위로 올라간 줄을 덮어쓰다 머리말이 스크롤백에 겹겹이 쌓이지 않게).
- 키 안내 줄이 터미널 폭보다 길면 두 줄로 나눕니다.
- 진행 표시(스피너) 줄은 그 줄을 그리는 동안만 자동 줄바꿈을 끄므로, 폭보다 긴 문구는 잘리고 다음 줄로 쌓이지 않습니다.

종료 코드는 성공 `0`, 실패 `1`, 사용법 오류 `2`, `q` · `Esc` · `n` 취소 `1`, `Ctrl-C`(`INT`) `130`, `Ctrl-\`(`QUIT`) `131`, `TERM` `143`, `HUP` `129`입니다. 네 신호 모두 같은 정리 경로(터미널 설정 · 커서 · 자동 줄바꿈 복원, 백그라운드 작업 종료, 임시 폴더 삭제)를 거칩니다. 설치할 것이 모두 건너뜀이면 아무것도 내려받지 않고 `0`으로 끝납니다.

내려받기와 검증은 아래 순서입니다.

1. `manifest.txt`를 받아 형식을 검증합니다(`format`, `name`, 버전 정규식, 커밋 40자 hex 또는 `unknown`, zip 이름, 소문자 sha256 64자, `bytes`, skill 이름 `^[a-z0-9-]+$`, 제어 문자 거부, 중복 거부). 오류 문구에 들어가는 원격 문자열(검증 전의 키 이름, `.sha256` 파일 내용, zip 항목 이름, 내려받기 · 풀기 도구의 오류 출력)은 출력 직전에 제어 문자와 UTF-8 C1 문자를 `?`로 바꿉니다. `.sha256`의 첫 필드가 64자 소문자 hex 가 아니면 값 대신 `(not a sha256 value)`를 보여 줍니다.
2. zip 과 `.sha256`을 받아 바이트 수와 sha256 을 `manifest.txt`와 `.sha256` 파일 둘 다와 비교합니다. 하나라도 다르면 아무것도 설치하지 않습니다.
3. zip 항목을 검사하고(`sharpening-skills/` 밖의 경로, `..`, `.`, 역슬래시 거부) 풉니다. 심볼릭 링크가 있으면 거부합니다.
4. 대상 폴더 안의 숨김 스테이징 폴더에 복사하고 표시 파일을 쓴 뒤 `mv`로 교체합니다. 중단되면 원래 폴더를 되돌립니다.

도구 선택 순서는 아래와 같습니다. 내려받기는 `curl`(`-fsSL --proto =https --proto-redir =https`, `127.0.0.1` · `localhost`의 `http`만 예외)이고 없으면 `wget -q -O`입니다. sha256 은 `sha256sum`, `shasum -a 256`, `openssl dgst -sha256` 순이고 결과는 마지막 필드를 읽습니다. 검증을 건너뛰지 않으므로 sha256 도구가 하나도 없으면 오류로 끝납니다.

풀기 도구는 있는 것을 `unzip`, `bsdtar`(없으면 bsdtar 인 `tar`), `python3 -I`의 `zipfile` 순서로 후보에 넣고, 내려받은 zip 의 항목 목록(`unzip -Z1`, `-tf`, `namelist()`)을 처음으로 읽어 낸 도구로 항목 검사와 풀기를 합니다. BusyBox 의 `unzip`은 `-Z`를 지원하지 않으므로(소스 `archival/unzip.c`의 옵션 문자열 `-d:lnotpqxjvK`, 모르는 옵션은 `bb_show_usage()`로 사용법 출력) 다음 후보로 넘어갑니다. 목록을 읽는 명령이 성공해도 출력이 비어 있으면 실패로 봅니다. 후보가 모두 실패하면 checksum 은 맞았다는 점과 Info-ZIP `unzip` · `bsdtar` · `python3` 중 하나를 설치하라는 안내를 출력하고 아무것도 설치하지 않습니다. 풀기 도구가 하나도 없으면 내려받기 전에 같은 안내로 끝납니다.

`curl -fsSL ... | sh`에는 한계가 있습니다. `curl`이 실패해도 파이프라인 종료 코드는 `sh`의 `0`이고, 스크립트가 중간에서 잘려 도착하면 앞부분이 이미 실행됩니다. 그래서 스크립트 본문 전체가 함수 안에 있고 마지막 줄 `main "$@"`에서만 실행되며, 안의 모든 명령은 표준 입력을 읽지 않게 `</dev/null` 또는 `</dev/tty`를 붙였습니다. 쇼케이스 `/skills` 페이지는 이 한계를 설명하지 않고, 더 조심하려는 사용자를 위해 "내려받은 `install.sh`를 확인한 뒤 `sh`로 실행"하는 두 단계 방법만 안내합니다.

구현에서 알아 둘 플랫폼 함정은 아래와 같습니다.

- 대화형 입력은 `/dev/tty`를 열어 읽습니다. 사용 가능 판정은 실제로 열어 봅니다(`test -r /dev/tty`는 제어 터미널이 없어도 참). 키는 `dd bs=1 count=1`로 한 바이트를 임시 파일에 읽고 `od` 16진으로 판별합니다. `ESC` 뒤에는 `stty min 0 time 1`(0.1초)로 바꿔 단독 `Esc`와 방향키를 구분하고, `ESC [` 뒤의 알 수 없는 긴 시퀀스(`F5` 등)는 최종 바이트까지 읽어 버립니다.
- `dd`는 백그라운드로 띄우고 `wait`로 기다립니다. 처음에는 `$(dd ... | od ...)` 명령 치환으로 읽었습니다. 그러자 메뉴를 다시 그린 직후 `dd`가 뜨기 전 몇 ms 안에 `Ctrl-C`가 오면 신호가 부모 셸에만 닿았고, 새로 뜬 `dd`는 터미널을 계속 기다려 다음 키를 누를 때까지 취소되지 않았습니다(의사 터미널 테스트가 단계 제목을 보자마자 `Ctrl-C`를 보내 매번 재현). POSIX 는 `wait` 중에 trap 이 걸린 신호가 오면 `wait`가 바로 끝나고 trap 이 실행된다고 정하므로 지금 방식에서는 바로 취소됩니다. 백그라운드 `dd`는 비대화형 셸 규칙에 따라 `INT` · `QUIT`을 무시하지만 정리 단계가 `kill`(`TERM`)로 끝냅니다.
- macOS 의 `stty`는 표준 출력이 표준 입력과 다른 파일이면 `stdout appears redirected, but stdin is the control descriptor` 경고를 표준 오류로 출력해 화면 줄 수가 어긋났습니다. 그래서 모든 `stty` 호출에 `2>/dev/null`을 붙였습니다.
- 자동 줄바꿈을 계속 끈 채 결과를 출력하면 긴 경로와 제거 명령이 잘립니다. 메뉴 블록을 다시 그리는 순간에만 `ESC[?7l`을 켰다가 되돌립니다.
- `stty -g`로 저장한 값을 복원한 직후 `lflag`에 `0x20000000` 비트가 하나 더 붙는 것은 설치 스크립트가 남긴 설정이 아닙니다. 스크립트 없이 `stty -icanon`을 켰다 되돌려도 같은 비트가 붙고 다음 정규 모드 읽기 뒤에 사라집니다(macOS 커널이 정규 모드를 다시 켤 때 붙이는 상태 비트로 보이며 이름은 확인하지 못했습니다).
- 색 판단은 실제 출력 대상을 기준으로 합니다. 대화형이면 화면을 `/dev/tty`로 보내므로 표준 출력이 파이프여도 색을 쓰되 `NO_COLOR`, `--no-color`, `TERM=dumb`이면 끕니다. 비대화형이면 표준 출력이 터미널일 때만 씁니다.

## 6. 표시 파일, 갱신, 제거

- 설치한 skill 폴더마다 `.sharpening-skills` 파일을 둡니다. 줄은 `name`, `version`, `commit`, `installed_at`(UTC ISO 8601), `source=sharpening-skills`입니다. zip 에는 들어 있지 않고 설치 스크립트가 씁니다. 숨김 파일이라 OpenCode 가 숨김 파일을 건너뛰는 동작과 충돌하지 않습니다.
- 이 파일이 있는 폴더만 설치 스크립트가 덮어쓰거나 지웁니다. 표시 파일의 `source`가 `sharpening-skills`이고 `name`이 폴더 이름과 같을 때만 유효하며, 대상 폴더나 표시 파일이 심볼릭 링크이면 없는 것으로 봅니다. 표시 파일이 없는 같은 이름의 폴더(사용자가 직접 만든 것)는 `skip`하고 `--force`를 줄 때만 교체합니다.
- 갱신은 같은 명령을 다시 실행하는 것입니다. 같은 버전이면 `reinstall (same version)`, 다른 버전이면 `update A -> B`로 보여 줍니다.
- 제거는 `--uninstall`입니다. `--skills`로 일부만 지울 수 있고, `--tools`가 없으면 세 도구의 경로를 모두 찾습니다. 대화형이면 `[y/N]`으로 확인합니다. 표시 파일이 없는 폴더는 남깁니다.
- 설치가 끝나면 도구별 다음 할 일을 안내합니다. Claude Code 는 `/reload-skills` 또는 새 세션, Gemini CLI 는 `/skills reload`와 신뢰 폴더 조건, OpenCode 는 재시작입니다(앞 조사의 각 도구 문서 기준).

## 7. 배포 흐름과 Pages 설정

사이트 조립(`bun run pages:build`), 배포 흐름(`pages-site` · `deploy-pages` 잡, 정식 버전 태그와 수동 `deploy_pages` 입력), Pages 설정 명령, 배포 뒤 확인은 `docs/memory/pages-site.md`가 정본입니다. skills 에만 해당하는 사항은 아래와 같습니다.

- 정식 버전 태그에서는 npm 게시가 성공한 뒤에만 Pages 를 배포합니다. 게시가 실패하면 Pages 의 묶음은 바뀌지 않아 게시한 버전과 설치 스크립트가 어긋나지 않습니다. 반대로 사이트를 만들지 못하면(`pages-site` 실패) npm 게시도 하지 않습니다. 수동 실행에서 `deploy_pages`를 켜면 npm 게시 없이 지금 커밋의 사이트(묶음 포함)를 배포하므로, 묶음 버전은 지금 커밋의 루트 `package.json` `version`입니다. 아직 게시되지 않은 버전이 묶음에 들어갈 수 있다는 뜻이므로 `sharpening-setup`이 설치하게 하는 `latest` 패키지와 묶음 버전이 다를 수 있습니다.
- 프리릴리스 태그(`v1.0.0-rc.1`처럼 이름에 `-`가 든 태그)에서는 `deploy-pages`를 건너뜁니다. npm 은 프리릴리스를 `--tag next`로 올려 `latest`를 지키고(`docs/memory/npm-publishing.md` 6절), `sharpening-setup`은 `latest` 패키지를 설치하게 하므로, Pages 의 기본 묶음도 마지막 정식 버전에 맞춰 둡니다. `pages-site` 잡은 프리릴리스에서도 사이트를 만들지만 배포하지 않습니다.
- Pages 는 `cache-control: max-age=600`으로 응답하므로 갱신이 보이기까지 최대 10분이 걸릴 수 있습니다. 이 사이에 `manifest.txt`와 zip 이 서로 다른 버전으로 내려오면 설치 스크립트가 체크섬 오류로 멈춥니다(확인하지 못함, 8절).

배포 뒤에는 `docs/memory/pages-site.md` 6절의 확인에 더해 아래를 봅니다.

- `manifest.txt`의 `version=`이 배포한 버전이고 `commit=`이 배포한 커밋인지, `.zip` · `.sh`의 `content-type`이 무엇인지(`curl | sh`에는 영향이 없을 것으로 보이지만 브라우저 다운로드 링크는 이때 확인), `/skills` 페이지가 열리고 파일 링크 4개가 열리는지 봅니다.
- 그다음 임시 `HOME`과 `--dir`로 실제 주소의 `install.sh`를 실행해 봅니다(4절의 명령에서 `--base-url`만 뺍니다).

## 8. 확인한 것과 확인하지 못한 것

확인한 것(2026-12-06, 로컬 macOS, Bun `1.4.5`):

- `shellcheck -s sh`와 `-s dash`로 `distribution/install.sh`(`0.11.0`) 경고 0건.
- `bun test`(자동 테스트):
    - `scripts/skills-installer.test.ts` 56건. 자체 시험용 묶음(skill 2개)을 `zip` CLI 로 만들어 쓰고, 셸 3종(`/bin/sh`, `/bin/dash`, `/bin/bash --posix`)마다 아래를 실행합니다.
        - 비대화형 15건: 설치, 갱신, 건너뜀과 `--force`, 체크섬 불일치, 잘못된 manifest, 묶음 밖 경로 · 심볼릭 링크가 든 zip 거부, `unzip`이 목록을 읽지 못할 때 다음 풀기 도구로 넘어감, 제거, 터미널 없음, 사용자 범위와 OpenCode 단독, 잘못된 옵션, 공백 든 `--dir`, `--list` · `--version`, 끝 슬래시 없는 `SHARPENING_SKILLS_BASE_URL`과 `--base-url` 우선, `curl | sh`.
        - 대화형(pty) 3건: 엔터와 `y`로 설치, `q` · `Ctrl-C` · `Ctrl-\` 취소(종료 코드 `1` · `130` · `131`), 대화형 제거.
        - 정적 검사 2건.
    - `scripts/build-skills-bundle.test.ts` 34건(안내 페이지 템플릿 테스트 5건 제거 뒤): 묶음 두 번 생성의 바이트 동일, 전 구성 파일, 실패 경로(출력 폴더가 `distribution/` 안이면 거부 포함), 실제 묶음을 로컬 서버로 서빙한 설치 통합 1건.
- `bun run skills:bundle`: 5개 파일 생성(안내 페이지 제거 뒤 2026-12-09 에 다시 확인), zip 항목은 2026-12-06 에 53개(manifest 2, `SKILL.md` 3, references 48: setup 7, ui 21, ui-review 20)를 확인했습니다. 1초 간격으로 두 번 만든 파일이 `cmp`로 동일하고, `unzip -t`, `bsdtar -tf`, Python `zipfile`이 모두 읽습니다.
- 생성기 산출물(`dist/skills-site`)을 로컬 `python3` 서버(`127.0.0.1` 빈 포트)에 올리고 `/bin/sh`와 `/bin/dash`로 임시 `HOME` · `--dir`에서 확인한 것:
    - Claude Code + Gemini CLI 설치(두 경로에 각 54개 파일, `.opencode` 없음), 같은 명령 재실행(`reinstalled` 6개), `--list`, `--version`, `curl | <셸> -s --` 재설치.
    - 표시 파일 없는 폴더 건너뜀과 `--force` 교체, 체크섬 불일치 거부(산출물 zip 끝에 바이트를 붙인 사본, 아무것도 쓰지 않음).
    - 사용자 범위 세 도구(`~/.config/opencode/skills` 없음), OpenCode 단독 사용자 범위, `--skills` 부분 제거와 전체 제거(손으로 만든 폴더는 남김), 실행마다 `TMPDIR` 비움.
    - 갱신 표시(`0.0.9 -> 0.1.0`)는 산출물 사본의 `manifest.txt` 버전만 `0.0.9`로 바꿔 먼저 설치한 뒤 원래 산출물로 다시 설치해 확인했습니다. 서로 다른 두 버전의 실제 산출물로 갱신해 본 적은 없습니다.
    - 풀기 · checksum 대체 경로: `PATH`를 좁혀 `python3` `zipfile` + `openssl dgst`(LibreSSL `3.3.6`), bsdtar 인 `tar` + `shasum`으로 설치까지 성공했습니다. `-Z`를 거부하는 가짜 `unzip`만 있으면 checksum 은 맞았다는 안내와 함께 종료 코드 `1`로 끝나고 아무것도 쓰지 않습니다.
- 의사 터미널(pty)에서 설치 스크립트를 파이프로 넘겨 화면 모델로 확인한 것: `/bin/dash`와 `/bin/sh`의 방향키 · `k`/`j` · 스페이스 · `a` · 엔터 · `q` · `Esc` · `Ctrl-C` · `Ctrl-\` · 애플리케이션 모드 방향키 · `F5` 무시, 커서와 자동 줄바꿈 복원, 임시 폴더 정리. 40x12 터미널에서 `Step 3`의 다시 그리기가 줄인 블록으로 화면 안에 머물고 스크롤백에 단계 제목이 쌓이지 않는 것, 키 안내가 두 줄로 나뉘는 것, 0.15초씩 늦춘 서버에서 30칸 · 44칸 터미널의 진행 표시가 스크롤백에 쌓이지 않는 것을 확인했습니다.
- 원격 문자열 정리: 이름 필드에 `ESC ] 0 ; ... BEL ESC [ 2 J`를 넣은 manifest 와 키 이름에 `ESC`를 넣은 manifest 로 `--version`을 실행해 표준 오류에 `ESC`가 나가지 않고 `?`로 바뀌는 것을 확인했습니다.
- 설치 안내는 쇼케이스 `/skills`로 옮겼습니다. 2026-12-09 에 확인한 것: 페이지의 내용 · 복사 버튼 · 내비게이션 E2E 6건과 5개 뷰포트 시각 스냅샷, 내보낸 사이트에서의 클라이언트 이동과 복사, `sha256sum -c`와 `shasum -a 256 -c`의 `OK`(`docs/memory/pages-site.md` 7 · 8절). 설치 스크립트는 임시 `HOME` · `TMPDIR`와 로컬 서버(`--base-url`)로 `--yes --scope user --tools claude,opencode --skills sharpening-ui,sharpening-ui-review`, `--list`, `--uninstall --yes --scope user`, `--yes --tools claude,gemini --dir <임시 폴더>`를 실행했습니다. 페이지에 적힌 `--yes` 단독(현재 폴더에 설치)과 대화형 `--uninstall`은 그 형태 그대로는 실행하지 않았습니다.
- 워크플로 `actionlint` `1.7.12` 통과.

확인하지 못한 것:

- 2026-12-06 게시 없는 수동 실행(실행 `47648629472`)에서 (당시 이름) `skills-bundle` 잡은 통과했고 `deploy-skills`는 의도대로 건너뛰었습니다. 확인하지 못한 것은 배포 잡(지금 이름 `deploy-pages`)을 GitHub 에서 실제로 실행한 것과 그 세부(`pages-site` 잡으로 바뀐 뒤의 실행 포함)입니다(`docs/memory/pages-site.md` 8절). Pages 설정 명령의 응답과 environment 가 생기는 시점은 2026-12-06 에 확인했습니다(`docs/memory/pages-site.md` 5절).
- 실제 주소 `https://b-hs.github.io/Sharpening/`에서의 설치(아직 게시 전), `.zip` · `.sh`의 `Content-Type`, 10분 캐시 때문에 `manifest.txt`와 zip 이 다른 버전으로 내려올 때 체크섬 오류 안내가 나오는지.
- Linux 의 실제 터미널과 GNU `stty` · GNU `dd` · BusyBox, Debian `dash` 의 버전 차이(macOS 의 `/bin/dash`로만 실행). 자동 테스트(`scripts/skills-installer.test.ts`, `scripts/build-skills-bundle.test.ts`)는 2026-12-06 CI(실행 `47648593786`, Ubuntu 러너, `/bin/sh`는 `dash`)에서 통과했습니다. 그 러너에서는 `/bin/sh`와 `dash`가 같은 파일이라 셸별 테스트가 한 번만 돌아 전체가 488건입니다(macOS 는 506건). 대화형 화면을 Linux 실제 터미널에서 본 적은 없습니다.
- `wget` 대체 경로(로컬에 없음), OpenSSL `3.x`의 `openssl dgst` 출력 형식(LibreSSL 로만 실행), 실제 BusyBox `unzip`에서 다음 풀기 도구로 넘어가는 것(BusyBox 소스와 가짜 `unzip`으로만 확인, Docker 금지라 Alpine 에서 실행하지 못함).
- Gemini CLI 가 설치된 skill 폴더를 실제로 인식하는지(설치돼 있지 않아 문서와 소스 기준), 그리고 세 도구에서 설명으로 올바른 skill 이 골라지는지. Claude Code 와 OpenCode 의 인식은 2026-12-06 에 확인했습니다: 로컬 묶음을 `--yes --tools claude,gemini`로 임시 프로젝트에 설치한 뒤 Claude Code(`claude -p`, Skill 도구만 켬)가 skill 목록에서 `sharpening-setup` · `sharpening-ui` · `sharpening-ui-review`를 돌려주었고, OpenCode 2.4.3(격리한 `HOME`, `OPENCODE_DISABLE_PROJECT_CONFIG` 해제, `GET /api/skill`)이 `.agents/skills`의 세 skill 을 목록에 올렸습니다(숨김 표시 파일 `.sharpening-skills`가 있어도 인식).
- 실제 GUI 터미널 앱(Terminal.app, iTerm2, VS Code, Windows Terminal)에서 점자 스피너 글꼴, 자동 줄바꿈 끄기(`ESC[?7l`) 지원, 깜빡임, 창 크기를 바꾼 직후의 다시 그리기(`SIGWINCH`는 잡지 않고 다음 키 입력 때 크기를 다시 읽음). Safari · Firefox 에서의 `/skills` 페이지 표시.
- `Ctrl-Z`(`SIGTSTP`)로 멈추면 터미널이 raw 상태로 남습니다(trap 하지 않음, `fg`로 돌아오면 계속 동작). 실행으로 확인하지 않았습니다.
- zip 이 다른 Bun 버전 사이에서도 같은 바이트인지(같은 `1.4.5` 안에서만 확인).
- 사용자용 skill 본문의 `grep` 금지 패턴(`sharpening-ui-review`)은 BSD grep 과 ugrep 에서만 실행했고 GNU grep 은 로컬에 없어 실행하지 못했습니다.
- `sharpening-setup`의 게시 전 대안 절차(원본 저장소를 클론해 `bun run pack:packages`, 사용자 프로젝트에 tarball 설치)는 실행하지 않았습니다.

## 출처

- GitHub Pages 와 Actions: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages, https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits, https://github.com/actions/upload-pages-artifact, https://github.com/actions/deploy-pages
- Pages · environment REST: https://docs.github.com/en/rest/pages/pages, https://docs.github.com/en/rest/deployments/branch-policies
- 도구별 skills 경로(앞 조사): https://code.claude.com/docs/en/skills.md, https://opencode.ai/docs/skills/, https://github.com/google-gemini/gemini-cli/blob/v0.72.0/docs/cli/skills.md
- `NO_COLOR`: https://no-color.org/
- 셸의 신호 처리(`wait` 중 trap 이 걸린 신호, 비동기 목록의 `SIGINT` · `SIGQUIT` 무시): https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html 의 Signals and Error Handling 절
- BusyBox `unzip` 옵션: https://raw.githubusercontent.com/mirror/busybox/master/archival/unzip.c, https://busybox.net/downloads/BusyBox.html
