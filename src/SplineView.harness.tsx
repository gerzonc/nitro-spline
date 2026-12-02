import { expect, fn, it, render, waitFor } from 'nitro-ui-harness'
import { SplineView } from 'nitro-ui-spline'
import { teapot, suzanne } from './scene'

it('reports a bad URL, then renders a replacement scene', async () => {
  const loaded = fn()
  const failed = fn()
  const props = { layout: { flex: 1 }, onLoad: loaded, onError: failed }
  const screen = await render(<SplineView {...props} source="not-a-scene-url" />)
  await waitFor(() => expect(failed).toHaveBeenCalledWith('Expected an HTTPS native scene URL or resource://name.'))
  await screen.rerender(<SplineView {...props} source={suzanne} />)
  await waitFor(() => expect(loaded).toHaveBeenCalledTimes(1), { timeout: 30000 })
  expect(failed).toHaveBeenCalledTimes(1)
  await screen.rerender(<SplineView {...props} source={teapot} />)
  await waitFor(() => expect(loaded).toHaveBeenCalledTimes(2), { timeout: 30000 })
  expect(failed).toHaveBeenCalledTimes(1)
  await screen.unmount()
}, 70000)
