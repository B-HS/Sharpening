# Sharpening

Sharpening is a design system built from a single set of design tokens: a `0px` structural radius and a `2px` control radius, surfaces without shadows, a three-level depth hierarchy of surface colors, and a `1px` hairline grid. The same tokens produce plain CSS, React components (shadcn/ui + Tailwind CSS v4), and React Native tokens and primitives.

- The default preset is the `neutral` palette, the `dark` theme, and the `micro` radius. Switch presets with the `data-palette` (`neutral`, `warm`), `data-theme` (`dark`, `light`), and `data-radius` (`micro`, `sharp`) attributes.
- Cards, panels, buttons, inputs, and toasts have no shadow. Shadows are reserved for floating surfaces such as overlays and menus, and for floating scroll buttons.
- The tokens are defined in `tokens/*.json`. `bun run tokens:build` generates `packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, and `docs/tokens.json` from them.

## Packages

| Package                                               | Contents                                                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [`@sharpening/css`](packages/css)                     | Plain CSS: tokens, reset, layout, and component classes (`.sp-*`)                          |
| [`@sharpening/shadcn`](packages/shadcn)               | 81 React components, a Tailwind CSS v4 theme, and shadcn registry JSON                     |
| [`@sharpening/native`](packages/native)               | Tokens and 7 primitive components for React Native                                         |
| [`@sharpening/scrollbar-toc`](packages/scrollbar-toc) | A table of contents indicator that draws document headings as bars along the viewport edge |

The four packages are released together under the same version. Each package's `README.md` covers its usage.

## Quick start

The packages are distributed under the `@sharpening` scope on the public npm registry, and the install commands below work only after they have been published. If `bun info @sharpening/css version` prints a version, the packages are published; if it prints `404 Not Found` and exits with code 1, they are not published yet. Until then, install the `dist/packages/*.tgz` tarballs that `bun run pack:packages` builds in this repository (`docs/adapters/nextjs-shadcn.md`, section 1-1).

### Next.js and React with Tailwind CSS v4

```bash
bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc
```

In your global CSS, import `tailwindcss` first, then the theme and the base styles.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

```tsx
import { Button } from '@sharpening/shadcn/components/button'

export const DeployButton = () => <Button variant='signal'>Deploy</Button>
```

### Plain CSS

```bash
bun add @sharpening/css
```

```ts
import '@sharpening/css'
```

```html
<html lang="en" data-palette="neutral" data-theme="dark" data-radius="micro">
    <body>
        <button class="sp-btn" data-variant="signal" data-size="sm">Deploy</button>
    </body>
</html>
```

### React Native

```bash
bun add @sharpening/native
```

```tsx
import { SpButton } from '@sharpening/native/components/sp-button'
import { SpThemeProvider } from '@sharpening/native/components/sp-theme-provider'

export const DeployScreen = () => (
    <SpThemeProvider themeKey='neutralDark' radiusMode='micro'>
        <SpButton label='Deploy' variant='signal' />
    </SpThemeProvider>
)
```

### shadcn registry

To copy component sources into your project instead of installing `@sharpening/shadcn` as a dependency, register the Sharpening registry in your `components.json`. The registry JSON ships inside the `@sharpening/shadcn` npm package under `dist/r/` and is served by npm CDNs; it is not hosted anywhere else. Replace `<version>` with an exact package version, for example `0.1.0`.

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

- jsDelivr is the default. To use unpkg instead, register `https://unpkg.com/@sharpening/shadcn@<version>/dist/r/{name}.json`.
- Pin an exact version. With a range (`@0.1`) or a tag (`@latest`), the source you receive changes whenever a new version is published.
- These URLs respond only after the package is published to npm.

The [`@sharpening/shadcn` README](packages/shadcn/README.md) describes where the files are placed and how dependencies between items are resolved.

## Showcase

`apps/showcase` is a Next.js App Router app with a home page (`/`), component documentation (`/components`, `/components/<slug>`), and six page examples (`/examples/paas-console`, `/examples/ai-workbench`, `/examples/workspace-settings`, `/examples/media-studio`, `/examples/developer-portal`, `/examples/tech-blog`). Its text is in Korean. It is not deployed anywhere; clone the repository and run it locally.

```bash
bun install
bun run --filter @sharpening/showcase dev
```

## Documentation

The documents in `docs/` are written in Korean.

| Document                             | Contents                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `docs/llms.txt`                      | Index of all documents and which ones to read for each task                                          |
| `docs/adapters/nextjs-shadcn.md`     | Using Sharpening with Next.js App Router and shadcn/ui, installation options, Server/Client boundary |
| `docs/adapters/nuxt.md`, `svelte.md` | Using the plain CSS or the Tailwind CSS v4 theme with Nuxt and SvelteKit                             |
| `docs/adapters/react-native-expo.md` | React Native tokens, primitive components, and how web rules map to React Native                     |
| `docs/components/CATALOG.md`         | Index of the 81 components (shadcn paths and matching plain CSS classes)                             |
| `docs/foundations/design-tokens.md`  | Color, depth, typography, dimension, radius, shadow, and motion tokens                               |
| `docs/ai/RULES.md`                   | Rules for radius, lines, shadows, color, motion, and scrolling                                       |
| `CHANGELOG.md`                       | Change history                                                                                       |

For AI coding tools, `AGENTS.md` is the entry document and skills live in `.claude/skills`.

## Development

The runtime and package manager is Bun (CI uses Bun `1.4.5`).

```bash
bun install
bun run format:check
bun run typecheck
bun run lint
bun run verify
bun test
bun run build
```

| Command                    | What it does                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `bun run tokens:build`     | Generates the CSS, Tailwind theme, React Native tokens, and token dictionary from `tokens/*.json`     |
| `bun run components:build` | Regenerates the showcase component documentation data                                                 |
| `bun run build:packages`   | Builds the four packages                                                                              |
| `bun run pack:packages`    | Builds the four packages and packs them as `.tgz` files in `dist/packages/`                           |
| `bun run test:consumer`    | Installs the `.tgz` files into an empty Next.js app and checks typecheck, build, and browser behavior |
| `bun run test:e2e`         | Runs the showcase Playwright E2E tests                                                                |

`docs/ai/HARNESS-CONTRACT.md` section 1 lists which checks to run for each kind of change.

## Releases

Pushing a version tag makes GitHub Actions publish the four packages to npm under that version once the checks pass. The procedure is in `docs/memory/npm-publishing.md`.

## License

[MIT](LICENSE)
