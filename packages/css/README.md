# @sharpening/css

The plain CSS package of the [Sharpening](https://github.com/B-HS/Sharpening) design system. It contains the design tokens (`--sp-*` custom properties), a reset, layout classes, and component classes (`.sp-*`). It has no JavaScript and no dependencies, so it works with any framework.

## Installation

```bash
bun add @sharpening/css
```

## Usage

In a project with a bundler, import the entry file once.

```ts
import '@sharpening/css'
```

Set the preset attributes on `<html>`, then mark up with the `.sp-*` classes and the `data-variant` and `data-size` attributes.

```html
<html lang="en" data-palette="neutral" data-theme="dark" data-radius="micro">
    <body>
        <section class="sp-card">
            <header class="sp-card-header">
                <h2 class="sp-card-title">Deployment</h2>
            </header>
            <div class="sp-card-content">
                <button class="sp-btn" data-variant="signal" data-size="sm">Deploy</button>
            </div>
        </section>
    </body>
</html>
```

Without a bundler, copy the single file `node_modules/@sharpening/css/dist/sharpening.css`, which has no `@import`, to a static path and link it with `<link rel="stylesheet">`.

## Entry points

Paths with a `.css` suffix, such as `@sharpening/css/sharpening.css`, `@sharpening/css/bundle.css`, and `@sharpening/css/tokens.css`, point to the same files.

| Path                         | Contents                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| `@sharpening/css`            | Entry file (`sharpening.css`) that `@import`s the four layers below in order. Bundlers inline them |
| `@sharpening/css/bundle`     | A single file (`dist/sharpening.css`) with the four layers concatenated. It has no `@import`       |
| `@sharpening/css/tokens`     | `--sp-*` tokens and preset selectors                                                               |
| `@sharpening/css/reset`      | Base styles in `@layer base`                                                                       |
| `@sharpening/css/layout`     | Layout classes in `@layer components` (`.sp-shell`, `.sp-sidebar`, `.sp-page-header`, and others)  |
| `@sharpening/css/components` | Component classes in `@layer components` (`.sp-btn`, `.sp-card`, `.sp-input`, and others)          |

To pick individual layers, import them in the order `tokens`, `reset`, `layout`, `components`.

## Presets

| Attribute      | Values            | Default   |
| -------------- | ----------------- | --------- |
| `data-palette` | `neutral`, `warm` | `neutral` |
| `data-theme`   | `dark`, `light`   | `dark`    |
| `data-radius`  | `micro`, `sharp`  | `micro`   |

`micro` uses a `0px` structural radius and a `2px` control radius. `sharp` sets every radius to `0px`.

`reset` applies Korean word-level line breaking (`word-break: keep-all`) only to elements whose `lang` is Korean. Declare `<html lang="ko">` on Korean pages.

## Using with Tailwind CSS v4

`reset`, `layout`, and `components` sit inside `@layer base` and `@layer components`, so they do not override Tailwind CSS v4 utilities. The `@sharpening/shadcn` theme already imports `tokens`, so add only the other three layers.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

## Dependencies

This package has no `dependencies` and no `peerDependencies`.

## What is tested

- The repository's consumer check (`bun run test:consumer`) covers installation in a Next.js app. It installs the package tarball into an empty Next.js app, builds it, and checks the `.sp-btn` height of `32px` and radius of `2px`, switching to `data-radius='sharp'`, and the `--sp-*` token definitions.
- Builds in Nuxt and SvelteKit apps have not been tested.

## Documentation

The documentation is written in Korean.

- [Plain CSS with Nuxt](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nuxt.md) and [SvelteKit](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/svelte.md)
- [Next.js with Tailwind CSS v4](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nextjs-shadcn.md)
- [Matching CSS classes for each component](https://github.com/B-HS/Sharpening/blob/main/docs/components/CATALOG.md)
- [Design token specification](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## License

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/css/LICENSE)
