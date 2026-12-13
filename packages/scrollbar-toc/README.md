# @sharpening/scrollbar-toc

A table of contents indicator that draws a document's headings (`h1` to `h6`) as short bars along the edge of the viewport. Each bar sits where the top of a scrollbar thumb rests once the page has scrolled to its heading, and clicking a bar scrolls to that heading. It is a DOM controller with no runtime dependencies, so it works with any framework. The `ScrollbarToc` component of the [Sharpening](https://github.com/B-HS/Sharpening) design system wraps this package.

## Installation

```bash
bun add @sharpening/scrollbar-toc
```

## Usage

```ts
import { createScrollbarToc } from '@sharpening/scrollbar-toc/dom'

const toc = createScrollbarToc(() => document.querySelector<HTMLElement>('article'), { inlineEndOffset: 8, buttonHeight: 22 })
```

- `createScrollbarToc(container, options?)` renders immediately and returns `{ refresh, destroy }`. Call `toc.destroy()` when leaving the view (an SPA route change or a component unmount) to remove the indicator and its listeners.
- `container` is an `HTMLElement` or a function `() => HTMLElement | null`. The function is called on every redraw, so it follows a container that is replaced or created later.
- When the size of the container or the document changes, when the container's content changes, or when the window is resized, the indicator redraws on the next frame.
- The bar for the heading at the current position gets `data-active='true'` and `aria-current='location'`.
- It works only in the browser. Importing the module has no side effects, so it is safe to import in server-rendering environments.

### Options

| Option            | Type                      | Default                                                             | Description                                                                                                                                  |
| ----------------- | ------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `exceptLevels`    | `readonly HeadingLevel[]` | None                                                                | Heading levels (`1` to `6`) to exclude                                                                                                       |
| `scrollOffset`    | `number`                  | The computed `scroll-padding-top` of `html`                         | Space (px) left above a heading after scrolling to it. Also the line used to decide the active heading                                       |
| `inlineEndOffset` | `number`                  | `0`                                                                 | Distance (px) between the indicator and the inline end of the viewport (the left side in RTL documents)                                      |
| `buttonHeight`    | `number`                  | `16`                                                                | Height (px) of an expanded label. Labels keep clear of each other by this height, and neighbors merge when the track cannot hold every label |
| `trackInset`      | `number`                  | `8`                                                                 | Distance (px) between the fixed chrome and the start of the track, and between the end of the track and the viewport bottom                  |
| `minThumbLength`  | `number`                  | `0`                                                                 | Smallest length (px) of the thumb of the scrollbar the indicator sits beside                                                                 |
| `scrollBehavior`  | `ScrollBehavior`          | `instant` with `prefers-reduced-motion: reduce`, otherwise `smooth` | Scroll behavior when an item is clicked                                                                                                      |

## Position

The track runs from `scrollOffset + trackInset` to `trackInset` above the viewport bottom. A scrollbar thumb on that track is `viewport height / document height` of the track long, rounded to whole pixels and at least `minThumbLength`, and travels the rest of the track over the scroll range. The top of a bar is where the top of that thumb rests once the page has scrolled to the heading, so a custom scrollbar with the same track lines up with the bars. Set `trackInset` and `minThumbLength` to the margin and the minimum thumb length of that scrollbar.

- Headings above the scroll offset sit at the track start. A heading the page cannot scroll to keeps the same scale, so its bar lies inside the thumb at the end of the document.
- Bars closer than `6px` (a `2px` bar and a `4px` gap) are moved apart: the upper bar keeps its place.
- Expanded labels are placed separately. A label centers on its bar, and labels that would overlap are stacked `4px` apart as close to their bars as possible, inside the track.

## Styling

This package sets only the position of the indicator items, not their look. Each item gets `position: fixed`, the `top` of its collapsed bar, its distance from the inline end, and the custom property `--scrollbar-toc-label-offset`: the distance in px from the top of the bar to the top of the expanded label. Item styles live in the `components` layer of `@sharpening/css`: `2px` collapsed bars, labels that expand and move by `--scrollbar-toc-label-offset`, and hiding at viewport widths of `1023px` and below and on touch devices. That CSS expands every label while the pointer is over an item, while the pointer is over an element with `data-slot='scrollbar-toc-rail'` (a rail the page reserves under the bars) or over the vertical track of a window-mode `VirtualScroll`, or while an item has keyboard focus. Without that CSS, style the items yourself with the selectors below and move expanded items with `translate: 0 var(--scrollbar-toc-label-offset)`.

| Selector                                                       | Target                                                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `div[data-slot='scrollbar-toc']`                               | The element that holds every item of one indicator. Appended to `document.body`                        |
| `button[data-bscroll-toc='true'][data-heading-level='1'..'6']` | An item. Its text is the heading label                                                                 |
| `[data-active='true']`                                         | The item at the current position                                                                       |
| `[data-heading-count]`                                         | An item that merges several headings because the track ran out of room (the number of merged headings) |

`@sharpening/css` draws expanded items `22px` tall, so pass `buttonHeight: 22` when using it. The `ScrollbarToc` component of `@sharpening/shadcn` uses `inlineEndOffset: 8` and `buttonHeight: 22` by default, and passes `trackInset: 4` and `minThumbLength: 28` to match the window scrollbar of its `VirtualScroll` component.

## Entry points

| Path                                    | Contents                                                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `@sharpening/scrollbar-toc/dom`         | `createScrollbarToc` and the types `ScrollbarTocContainer`, `ScrollbarTocOptions`, `ScrollbarTocController` |
| `@sharpening/scrollbar-toc/core/<name>` | Pure calculation modules that do not reference browser globals                                              |

The `core` modules are `heading-levels` (`HeadingLevel`, `isHeadingLevel`, `toHeadingSelector`), `track-layout` (`layoutTrack`), `scroll-target` (`resolveScrollTarget`, `resolveMaxScrollY`), and `active-heading` (`resolveActiveHeading`, `pinNavigationTarget`).

## Dependencies

This package has no `dependencies` and no `peerDependencies`.

## Relationship to the `scrollbar-toc` npm package

This package is a modified port of the source of the npm package `scrollbar-toc` (`1.0.3`). It does not include the original public API (`setScrollToc`, `parseHeading`, `calculateHeadingPositions`, `renderButtons`), so the two are not interchangeable.

## What is tested

- The repository's tests check the pure calculations, DOM behavior on happy-dom, the build output and tarball contents, and importing in Node without a DOM.
- Browser behavior is tested in a Next.js app through the `ScrollbarToc` React component of `@sharpening/shadcn`. Direct use from other frameworks has not been tested.

## Documentation

The documentation is written in Korean.

- [`ScrollbarToc` specification and package API](https://github.com/B-HS/Sharpening/blob/main/docs/components/editorial-and-scroll.md)

## License

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/scrollbar-toc/LICENSE)
