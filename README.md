# Sharpening

A design system built from one set of design tokens: a `0px` structural radius with a `2px` control radius, surfaces without shadows, three levels of surface depth, and a `1px` hairline grid. The same tokens produce plain CSS, React components (shadcn/ui + Tailwind CSS v4), and React Native tokens and primitives.

- Showcase and component documentation: <https://b-hs.github.io/Sharpening/> (in Korean)
- Change history: [CHANGELOG.md](CHANGELOG.md)

## Packages

| Package                                               | Contents                                                               |
| ----------------------------------------------------- | ---------------------------------------------------------------------- |
| [`@sharpening/core`](packages/shadcn)                 | 81 React components, a Tailwind CSS v4 theme, and shadcn registry JSON |
| [`@sharpening/css`](packages/css)                     | Plain CSS: tokens, reset, layout, and component classes (`.sp-*`)      |
| [`@sharpening/scrollbar-toc`](packages/scrollbar-toc) | A table of contents indicator drawn as bars along the viewport edge    |
| [`@sharpening/native`](packages/native)               | Tokens and 7 primitive components for React Native                     |
| [`SharpeningUI`](ios)                                 | Swift package for iPhone apps in SwiftUI: tokens, shell, and controls  |

The four `@sharpening/*` packages are published to npm under the same version, and each package's README covers its usage. `@sharpening/core` was named `@sharpening/shadcn` in `0.2.0`.

## Install

### React and Next.js with Tailwind CSS v4

```bash
bun add @sharpening/core @sharpening/css @sharpening/scrollbar-toc
```

In your global CSS, import `tailwindcss` first, then the theme and the base styles.

```css
@import 'tailwindcss';
@import '@sharpening/core/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

```tsx
import { Button } from '@sharpening/core/components/button'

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
<button class="sp-btn" data-variant="signal" data-size="sm">Deploy</button>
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

### iOS with SwiftUI

`SharpeningUI` is a local Swift package and is not published to npm. Clone this repository and add `ios` to your Xcode project as a local package. The design rules for iPhone screens are in [`docs/ios/RULES.md`](docs/ios/RULES.md) (in Korean).

```swift
import SharpeningUI
import SwiftUI

struct NotesScreen: View {
    var body: some View {
        ScrollView { SpItemRow("Weekly meeting", note: "Next one on Thursday", value: "10:18") }
            .spScreen("All notes", note: "1 note")
    }
}
```

### shadcn registry

To copy component sources into your project instead of depending on `@sharpening/core`, register the registry in your `components.json` and add items with the shadcn CLI. The registry JSON ships inside the npm package and is served by npm CDNs. Replace `<version>` with an exact published version.

```json
{
    "registries": {
        "@sharpening": "https://cdn.jsdelivr.net/npm/@sharpening/core@<version>/dist/r/{name}.json"
    }
}
```

```bash
bunx shadcn@latest add @sharpening/theme @sharpening/button
```

unpkg serves the same files at `https://unpkg.com/@sharpening/core@<version>/dist/r/{name}.json`. The [`@sharpening/core` README](packages/shadcn/README.md) describes where the files go and how item dependencies are resolved.

## Presets

The default preset is the `neutral` palette, the `dark` theme, and the `micro` radius. Switch presets at runtime with attributes on `<html>`.

| Attribute      | Values            |
| -------------- | ----------------- |
| `data-palette` | `neutral`, `warm` |
| `data-theme`   | `dark`, `light`   |
| `data-radius`  | `micro`, `sharp`  |

## AI coding skills

Three agent skills help you use Sharpening in your own project with Claude Code, Gemini CLI, and OpenCode.

| Skill                  | What it does                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `sharpening-setup`     | Installs and configures the packages (npm or the shadcn registry, CSS import order, presets) |
| `sharpening-ui`        | Builds screens and widgets, or fixes their look and layout, following the Sharpening rules   |
| `sharpening-ui-review` | Reviews your UI code against the rules and reports violations with file, line, and a fix     |

```bash
curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh
```

The command opens an interactive installer where you pick the scope (this project or your user account), the tools, and the skills. Run it again to update.

- Without the interactive screen, pass options after `sh -s --`: `--yes` installs without questions, `--list` prints the available skills and the bundle version, and `--uninstall` removes the skill folders the installer created.
- To read the script first, download it with `curl -fsSL -o install.sh https://b-hs.github.io/Sharpening/install.sh` and run `sh install.sh --help`.
- The installer checks the SHA-256 checksum and the size of the download before it installs anything. The checksum comes from the same site, so it catches damaged downloads but is not a signature.
- Every option and the install locations are listed on <https://b-hs.github.io/Sharpening/skills> (in Korean).

## Documentation

The documents in `docs/` are written in Korean.

| Document                             | Contents                                                               |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `docs/llms.txt`                      | Index of all documents and which ones to read for each task            |
| `docs/adapters/nextjs-shadcn.md`     | Next.js App Router and shadcn/ui setup, installation options           |
| `docs/adapters/nuxt.md`, `svelte.md` | Plain CSS or the Tailwind CSS v4 theme with Nuxt and SvelteKit         |
| `docs/adapters/react-native-expo.md` | React Native tokens and primitives, and how web rules map to them      |
| `docs/adapters/ios-swiftui.md`       | The Swift package for iPhone apps                                      |
| `docs/ios/RULES.md`                  | Design rules for iPhone screens                                        |
| `docs/components/CATALOG.md`         | Index of the 81 components                                             |
| `docs/foundations/design-tokens.md`  | Color, depth, typography, dimension, radius, shadow, and motion tokens |
| `docs/ai/RULES.md`                   | Rules for radius, lines, shadows, color, motion, and scrolling         |

## Development

The runtime and package manager is Bun.

```bash
bun install
bun run --filter @sharpening/showcase dev
```

- Checks before finishing a change: `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`, `bun test`, and `bun run build`. `docs/ai/HARNESS-CONTRACT.md` section 1 lists the extra checks for each kind of change.
- The tokens are defined in `tokens/*.json`. `bun run tokens:build` generates the CSS, the Tailwind theme, the React Native tokens, and `docs/tokens.json` from them.
- AI coding tools working in this repository start from `AGENTS.md`. Their skills live in `.claude/skills` and are separate from the skills above.
- Releases: pushing a `v<version>` tag makes GitHub Actions run the checks, publish the four packages to npm through trusted publishing, and deploy the showcase and the skills installer to GitHub Pages. The procedure is in `docs/memory/npm-publishing.md`.

## License

[MIT](LICENSE)
