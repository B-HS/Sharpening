# @sharpening/shadcn

The React component package of the [Sharpening](https://github.com/B-HS/Sharpening) design system. It contains 81 components that follow the shadcn/ui setup (Radix UI + Tailwind CSS v4), a Tailwind CSS v4 theme, and shadcn registry JSON.

There are two ways to use it.

| Method   | Who owns the source                             | How to update                 | Best for                                     |
| -------- | ----------------------------------------------- | ----------------------------- | -------------------------------------------- |
| Package  | Build output in `node_modules`                  | Bump the package version      | Following the design system as is            |
| Registry | Copied into your project, where you can edit it | Fetch again with `shadcn add` | Adapting components for a particular project |

## Package

### Installation

```bash
bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc
```

`@sharpening/css` and `@sharpening/scrollbar-toc` are required peer dependencies, so install them together. Tailwind CSS v4 is not declared as a peer dependency; install and configure it in your project separately.

### Global CSS

Import `tailwindcss` first, then the theme and the base styles. The theme scans the component sources inside the package with `@source`, so you do not need to add `@source` yourself.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

Set the preset attributes on `<html>`. This is the root layout of a Next.js App Router app.

```tsx
<html lang='en' data-scroll-behavior='smooth' data-palette='neutral' data-theme='dark' data-radius='micro' className='dark' suppressHydrationWarning>
```

### Components

There is no barrel entry point. Import each component from its own path.

```tsx
import { Button } from '@sharpening/shadcn/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@sharpening/shadcn/components/card'
import { cn } from '@sharpening/shadcn/lib/cn'

export const DeployCard = ({ className }: { className?: string }) => (
    <Card className={cn('w-80', className)}>
        <CardHeader>
            <CardTitle>Deployment</CardTitle>
        </CardHeader>
        <CardContent>
            <Button variant='signal'>Deploy</Button>
        </CardContent>
    </Card>
)
```

- Client component files start with `'use client'`. A Server Component page can import server-rendered components such as `Card` and `Button` and client components such as `Dialog` directly.
- Next.js needs no `transpilePackages` or `tsconfig` `paths` settings. Both `bundler` and `nodenext` are supported for `moduleResolution`.

### Entry points

| Path                                                       | Contents                                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `@sharpening/shadcn/components/<name>`                     | Components (ESM `.js` and `.d.ts`)                                                        |
| `@sharpening/shadcn/lib/cn`                                | `cn`, the class name merge utility                                                        |
| `@sharpening/shadcn/theme`, `@sharpening/shadcn/theme.css` | Tailwind CSS v4 theme (`@theme inline` mapping, `@custom-variant dark`, motion keyframes) |
| `@sharpening/shadcn/registry`                              | `registry.json`, the source index of the registry                                         |

### Peer dependencies

| Package                                        | Range                                     |
| ---------------------------------------------- | ----------------------------------------- |
| `@sharpening/css`, `@sharpening/scrollbar-toc` | Caret range of this package's own version |
| `react`                                        | `^19.0.0`                                 |
| `radix-ui`                                     | `^1.0.0`                                  |
| `lucide-react`                                 | `^1.0.0`                                  |
| `sonner`                                       | `^2.0.0`                                  |
| `class-variance-authority`                     | `^0.7.1`                                  |
| `clsx`                                         | `^2.1.1`                                  |
| `tailwind-merge`                               | `^3.0.0`                                  |

## Registry

The registry JSON lives in the package's `dist/r/` directory: items for the components, the support modules, and the theme, plus the `registry.json` index. It is not hosted separately. Instead, register an npm CDN URL, which serves the files of the npm package as they are, under `registries` in your project's `components.json`. Replace `<version>` with the package version you want, for example `0.1.0`, and keep it pinned.

```json
{
    "registries": {
        "@sharpening": "https://cdn.jsdelivr.net/npm/@sharpening/shadcn@<version>/dist/r/{name}.json"
    }
}
```

```bash
bunx shadcn@latest add @sharpening/theme @sharpening/button
```

- To use unpkg, the URL is `https://unpkg.com/@sharpening/shadcn@<version>/dist/r/{name}.json`.
- Dependencies between items are recorded as `@sharpening/<name>`, so they are fetched through the same `registries` entry.
- Components are placed in `aliases.ui`. Support modules are placed under `aliases.lib`, in `sharpening/cn.ts` and `sharpening/internal/*`.
- The `theme` item merges the `@theme inline` mapping and the `--sp-*` tokens into your project's Tailwind CSS file.
- The npm dependencies of the items (`radix-ui`, `lucide-react`, and others) are recorded with the ranges in this package's `peerDependencies`. The `scrollbar-toc` item declares `@sharpening/scrollbar-toc` as an npm dependency.

The CDN URLs above respond only after the package is published to npm. Namespace installation was tested with shadcn CLI `4.24.1` by serving the same JSON from a local static server. Installation from the CDN URLs has not been tested yet.

## What is tested

- The repository's consumer check (`bun run test:consumer`) covers the package method. It installs the tarballs into an empty Next.js app and checks typecheck, `next build --webpack`, the server-rendered markup, `Dialog` hydration, and `ScrollbarToc` behavior.
- Other frameworks and bundlers have not been tested.

## Documentation

The documentation is written in Korean.

- [Next.js App Router setup and installation options](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nextjs-shadcn.md)
- [Index of the 81 components](https://github.com/B-HS/Sharpening/blob/main/docs/components/CATALOG.md)
- [Design rules](https://github.com/B-HS/Sharpening/blob/main/docs/ai/RULES.md)
- [Design token specification](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## License

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/shadcn/LICENSE)
