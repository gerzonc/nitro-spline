<img src="assets/nitro-ui-spline.svg" width="360" alt="NitroUI with a Spline-colored gradient" />

# nitro-ui-spline

Render interactive [Spline](https://spline.design/) scenes in [NitroUI](https://nitro-ui.com/) apps for iOS and Android. `SplineView` uses Spline’s native players, so you can load a scene over HTTPS or bundle it for offline use without a WebView.

[Installation](#installation) · [Usage](#usage) · [API](#api) · [Example app](#example-app)

## Installation

The library lives in [`Modules/Spline`](Modules/Spline). It targets NitroUI **0.3.0** with React **19.3.0**, iOS **16+**, and Android **API 26+** with Vulkan support.

NitroUI 0.3.0 automatically links native modules listed in your app’s `dependencies`. `nitro-ui-spline` is not yet published on npm, so install it from a local package:

1. From this repository’s root, pack the **library**, not the example app:

   ```sh
   bun pm pack --cwd Modules/Spline
   ```

2. From your NitroUI app’s root, add the resulting tarball and prepare the native projects:

   ```sh
   bun add /path/to/nitro-ui-spline/Modules/Spline/nitro-ui-spline-0.1.0.tgz
   bun run nitro-ui prepare
   ```

   Keep the tarball at a path available to anyone installing your app (for example, `vendor/` inside the app repository). No `workspaces` or `app.json` changes are required in the consuming app.

3. On Android, add these permissions inside `<manifest>` in `android/app/src/main/AndroidManifest.xml` if they aren’t already declared:

   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
   ```

4. Rebuild your native app. The module’s Swift package and Gradle configuration bring in the Spline runtimes.

## Usage

In Spline, choose **Export → Apple Platform → Embed** for iOS or **Export → Android → Embed** for Android. Pass the native export URL for each platform to `source`. An editor link or a web `.splinecode` export won’t load in a native player.

```tsx
import { Platform } from 'nitro-ui-core'
import { SplineView } from 'nitro-ui-spline'

const source = Platform.select({
  ios: 'https://build.spline.design/nDkzGcy787CUJYaEI-gy/scene.splineswift',
  android: 'https://build.spline.design/nDkzGcy787CUJYaEI-gy/scene.splinecontent',
})

export function Scene() {
  return (
    <SplineView
      source={source}
      layout={{ width: 320, height: 320 }}
      onError={(message) => console.error(message)}
    />
  )
}
```

Give the view a width and height, or use `layout={{ flex: 1 }}` inside a sized parent. Gestures come from the scene’s play settings. For a model that turns under one finger, enable one-touch orbit in the export and place the player outside any scroll view that needs the same drag.

### Bundle a scene for offline use

Both platforms can load the same native `.splinecontent` document. For example, to bundle [`suzanne.splinecontent`](scenes/raw/suzanne.splinecontent):

- **iOS:** Add the file to the app target’s **Copy Bundle Resources** build phase.
- **Android:** Place it in `android/app/src/main/res/raw/`. If resource shrinking is enabled, keep `@raw/suzanne` as in the [sample’s keep file](android/app/src/main/res/raw/com_gerzonc_spline_keep.xml).

Use the resource name **without the extension**. Start the name with a lowercase letter and use only lowercase letters, digits, and underscores.

```tsx
<SplineView source="resource://suzanne" layout={{ width: 320, height: 320 }} />
```

## API

`SplineView` accepts standard NitroUI view props, including `layout` and `style`, plus these [scene props](Modules/Spline/src/index.ts):

| Prop | Type | Description |
| --- | --- | --- |
| `source` | `string` | Required. A native HTTPS export URL or `resource://name`. Changing it replaces the current player. |
| `onLoad` | `() => void` | Called when the native scene is ready. It receives no scene or player handle. |
| `onError` | `(message: string) => void` | Called with a message for an invalid source or a native loading error. |

Unmounting the view releases the player. Interactions authored in Spline run inside the native scene; the component does not expose JavaScript methods for querying objects, emitting events, or updating scene variables.

## Example app

The repository root is a runnable gallery, [Form Archive](src/App.tsx). Tap a live thumbnail to open the model, drag to orbit, and pinch to zoom. Both [bundled models](scenes/raw) work offline: Blender’s subdivided Suzanne and the Utah teapot generated with Blender’s [Extra Objects teapot tool](https://github.com/blender/blender-addons/blob/main/add_mesh_extra_objects/add_mesh_teapot.py).

From the repository root, run `bun install`, then launch either platform:

```sh
bun run ios --device <simulator-UDID> --release
bun run android --device <adb-serial> --release
```

For a physical iPhone, open `ios/NitroUI.xcodeproj`, select your signing team and device, and run the `NitroUI` scheme in Release. To type-check or run the native tests:

```sh
bun run typecheck
bun run nitro-ui test --platform ios --device <simulator-UDID>
bun run nitro-ui test --platform android --device <emulator-serial>
```

## Related projects

- [react-spline](https://github.com/splinetool/react-spline) — Spline’s integration for React websites.
- [spline-ios](https://github.com/splinetool/spline-ios) — Spline’s native runtime used by `SplineView` on iOS.

## Contributing

For changes to `Modules/Spline`, run `bun run changeset` and include the generated file in your pull request. Documentation and sample-only changes don’t need a changeset.

## License

[MIT](LICENSE)
