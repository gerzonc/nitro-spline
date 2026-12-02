# nitro-ui-spline

Render interactive Spline scenes with native iOS and Android players in a NitroUI 0.3.0 app.

```sh
bun add nitro-ui-spline
bun run nitro-ui prepare
```

Rebuild the native app. On Android, declare the `INTERNET` and `ACCESS_NETWORK_STATE` permissions.

```tsx
import { SplineView } from 'nitro-ui-spline'

// Bundle suzanne.splinecontent in iOS app resources and Android res/raw.
export function Study() {
  return <SplineView source="resource://suzanne" layout={{ width: 320, height: 320 }} />
}
```

`source` also accepts HTTPS native export URLs. Use `onLoad={() => …}` for scene readiness and `onError={(message) => …}` for loading failures.
