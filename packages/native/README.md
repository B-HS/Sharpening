# @sharpening/native

The React Native package of the [Sharpening](https://github.com/B-HS/Sharpening) design system. It contains tokens generated from the same source as the web packages (`SHARPENING_NATIVE_TOKENS`), a theme provider, and 7 primitive components. The components use only `react-native` core (`View`, `Text`, `Pressable`, `TextInput`, `ScrollView`, `StyleSheet`) and no native modules.

## Installation

```bash
bun add @sharpening/native
```

## Usage

There is no barrel entry point. Import each module from its own path.

```tsx
import { SpButton } from '@sharpening/native/components/sp-button'
import { SpCard } from '@sharpening/native/components/sp-card'
import { SpThemeProvider } from '@sharpening/native/components/sp-theme-provider'

export const DeployScreen = () => (
    <SpThemeProvider themeKey='neutralDark' radiusMode='micro'>
        <SpCard title='Deployment' description='main branch'>
            <SpButton label='Deploy' variant='signal' />
        </SpCard>
    </SpThemeProvider>
)
```

You can also use the tokens on their own. The `tokens` module does not import `react-native`.

```ts
import { SHARPENING_NATIVE_TOKENS, type SharpeningNativeThemeKey } from '@sharpening/native/tokens'

const themeKey: SharpeningNativeThemeKey = 'neutralDark'
const colors = SHARPENING_NATIVE_TOKENS.themes[themeKey]
```

## Entry points

| Path                                   | Contents                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `@sharpening/native/tokens`            | `SHARPENING_NATIVE_TOKENS` and the types `SharpeningNativeThemeKey` and `SharpeningNativeTokens`             |
| `@sharpening/native/components/<name>` | `sp-theme-provider`, `sp-button`, `sp-card`, `sp-input`, `sp-badge`, `sp-section-row`, `sp-tabs`, `sp-empty` |
| `@sharpening/native/theme/<name>`      | `use-sp-theme` (`useSpTheme`), `create-sp-theme` (`createSpTheme`), `sp-theme-context`                       |
| `@sharpening/native/styles/<name>`     | Pure style builders used by the components (`create-sp-button-styles` and others)                            |

## Theme

| Prop         | Values                                                 | Default       |
| ------------ | ------------------------------------------------------ | ------------- |
| `themeKey`   | `neutralDark`, `neutralLight`, `warmDark`, `warmLight` | `neutralDark` |
| `radiusMode` | `micro`, `sharp`                                       | `micro`       |

Outside `SpThemeProvider`, the components use the defaults. When screen code needs the same theme values, read `colors`, `radius`, and `hairlineWidth` with `useSpTheme()`.

## Peer dependencies

| Package        | Range      |
| -------------- | ---------- |
| `react`        | `^19.0.0`  |
| `react-native` | `>=0.79.0` |

## What is tested

- The repository's tests check the invariants of the style builders, the build output and tarball contents, and importing `tokens` in Node. Type checking was done against `react-native` `0.88.1`.
- The package has not been run on a device, a simulator, or Expo, and Metro bundling has not been tested.

## Documentation

The documentation is written in Korean.

- [React Native setup, component props, and mapping of web rules](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/react-native-expo.md)
- [Design token specification](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## License

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/native/LICENSE)
