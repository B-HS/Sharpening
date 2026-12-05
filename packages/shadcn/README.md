# @sharpening/shadcn

[Sharpening](https://github.com/B-HS/Sharpening) 디자인 시스템의 React 컴포넌트 패키지입니다. shadcn/ui 구성(Radix UI + Tailwind CSS v4)을 따르는 컴포넌트 81종, Tailwind CSS v4 테마, shadcn 레지스트리 JSON을 담고 있습니다.

쓰는 방식은 두 가지입니다.

| 방식       | 소스 소유                               | 갱신 방법                | 적합한 경우                        |
| ---------- | --------------------------------------- | ------------------------ | ---------------------------------- |
| 패키지     | `node_modules`의 빌드 산출물            | 패키지 버전 올리기       | 디자인 시스템을 그대로 따를 때     |
| 레지스트리 | 소비 프로젝트로 복사되어 직접 수정 가능 | `shadcn add`로 다시 받기 | 컴포넌트를 프로젝트별로 고쳐 쓸 때 |

## 패키지 방식

### 설치

```bash
bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc
```

`@sharpening/css`와 `@sharpening/scrollbar-toc`는 필수 peer 의존성이므로 함께 설치합니다. Tailwind CSS v4는 peer 의존성으로 선언하지 않으므로 프로젝트에 따로 설치하고 설정합니다.

### 전역 CSS

`tailwindcss`를 먼저 불러온 뒤 테마와 기본 스타일을 불러옵니다. 테마가 패키지 안의 컴포넌트 소스를 `@source`로 스캔하므로 `@source`를 따로 지정하지 않습니다.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

`<html>`에 프리셋 속성을 둡니다. 아래는 Next.js App Router의 루트 레이아웃입니다.

```tsx
<html lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-theme='dark' data-radius='micro' className='dark' suppressHydrationWarning>
```

### 컴포넌트

배럴 진입점이 없습니다. 컴포넌트마다 경로를 직접 import 합니다.

```tsx
import { Button } from '@sharpening/shadcn/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@sharpening/shadcn/components/card'
import { cn } from '@sharpening/shadcn/lib/cn'

export const DeployCard = ({ className }: { className?: string }) => (
    <Card className={cn('w-80', className)}>
        <CardHeader>
            <CardTitle>배포</CardTitle>
        </CardHeader>
        <CardContent>
            <Button variant='signal'>배포 실행</Button>
        </CardContent>
    </Card>
)
```

- 클라이언트 컴포넌트 파일은 첫 줄에 `'use client'`가 있습니다. Server Component 페이지에서 `Card` · `Button` 같은 서버 렌더링 컴포넌트와 `Dialog` 같은 클라이언트 컴포넌트를 그대로 import 합니다.
- Next.js에서 `transpilePackages`와 `tsconfig` `paths` 설정이 필요 없습니다. `moduleResolution`은 `bundler`와 `nodenext`를 지원합니다.

### 진입 경로

| 경로                                                       | 내용                                                                              |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `@sharpening/shadcn/components/<이름>`                     | 컴포넌트(ESM `.js`와 `.d.ts`)                                                     |
| `@sharpening/shadcn/lib/cn`                                | 클래스 병합 유틸 `cn`                                                             |
| `@sharpening/shadcn/theme`, `@sharpening/shadcn/theme.css` | Tailwind CSS v4 테마(`@theme inline` 매핑, `@custom-variant dark`, 모션 키프레임) |
| `@sharpening/shadcn/registry`                              | 레지스트리 원본 색인 `registry.json`                                              |

### peer 의존성

| 패키지                                         | 범위                       |
| ---------------------------------------------- | -------------------------- |
| `@sharpening/css`, `@sharpening/scrollbar-toc` | 이 패키지 버전의 캐럿 범위 |
| `react`                                        | `^19.0.0`                  |
| `radix-ui`                                     | `^1.0.0`                   |
| `lucide-react`                                 | `^1.0.0`                   |
| `sonner`                                       | `^2.0.0`                   |
| `class-variance-authority`                     | `^0.7.1`                   |
| `clsx`                                         | `^2.1.1`                   |
| `tailwind-merge`                               | `^3.0.0`                   |

## 레지스트리 방식

레지스트리 JSON은 패키지의 `dist/r/`에 들어 있습니다(컴포넌트, 지원 모듈, 테마 아이템과 색인 `registry.json`). 따로 호스팅하지 않고, npm 패키지의 파일을 그대로 서빙하는 CDN 주소를 소비 프로젝트 `components.json`의 `registries`에 등록합니다. `<버전>`은 쓸 패키지 버전(예: `0.1.0`)으로 바꿔 고정합니다.

```json
{
    "registries": {
        "@sharpening": "https://cdn.jsdelivr.net/npm/@sharpening/shadcn@<버전>/dist/r/{name}.json"
    }
}
```

```bash
bunx shadcn@latest add @sharpening/theme @sharpening/button
```

- unpkg를 쓸 때의 주소는 `https://unpkg.com/@sharpening/shadcn@<버전>/dist/r/{name}.json`입니다.
- 아이템끼리의 의존은 `@sharpening/<이름>`으로 기록돼 있어 같은 `registries` 설정으로 함께 받습니다.
- 컴포넌트는 `aliases.ui`에, 지원 모듈은 `aliases.lib` 아래 `sharpening/cn.ts`와 `sharpening/internal/*`에 놓입니다.
- `theme` 아이템은 소비 프로젝트의 Tailwind CSS 파일에 `@theme inline` 매핑과 `--sp-*` 토큰을 병합합니다.
- 아이템이 쓰는 npm 의존성(`radix-ui`, `lucide-react` 등)은 이 패키지 `peerDependencies`의 범위로 기록돼 있습니다. `scrollbar-toc` 아이템은 `@sharpening/scrollbar-toc`를 npm 의존성으로 선언합니다.

위 CDN 주소는 패키지가 npm에 게시된 뒤에 응답합니다. 네임스페이스 설치는 같은 JSON을 로컬 정적 서버로 제공해 shadcn CLI `4.24.1`의 `--dry-run`으로 확인했고, CDN 주소로 받는 설치는 아직 확인하지 않았습니다.

## 검증 범위

- 패키지 방식은 저장소의 소비자 검증(`bun run test:consumer`)이 확인합니다. tarball을 빈 Next.js 앱에 설치해 타입체크, `next build --webpack`, 서버 렌더링 마크업, `Dialog` 하이드레이션, `ScrollbarToc` 동작을 봅니다.
- 그 밖의 프레임워크와 번들러에서는 확인하지 않았습니다.

## 문서

- [Next.js App Router 적용과 설치 방식](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nextjs-shadcn.md)
- [컴포넌트 81종 색인](https://github.com/B-HS/Sharpening/blob/main/docs/components/CATALOG.md)
- [디자인 규칙](https://github.com/B-HS/Sharpening/blob/main/docs/ai/RULES.md)
- [디자인 토큰 명세](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## 라이선스

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/shadcn/LICENSE)
