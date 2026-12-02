import { useLayoutEffect } from 'react'
import { expect, it, render, waitFor } from 'nitro-ui-harness'
import { createStackNavigator, NavigationContainer, SharedElement, type StackNavigationProp } from 'nitro-ui-navigation'
import { SplineView } from 'nitro-ui-spline'
import { teapot } from './scene'

type Routes = { Index: undefined; Study: undefined }
const Stack = createStackNavigator<Routes>()

it('keeps the reopened study when the preceding native pop finishes', async () => {
  let index: StackNavigationProp<Routes, 'Index'> | undefined
  let study: StackNavigationProp<Routes, 'Study'> | undefined
  let ready = false
  let loads = 0
  let mounts = 0
  let unmounts = 0

  function Index({ navigation }: { navigation: StackNavigationProp<Routes, 'Index'> }) {
    useLayoutEffect(() => { index = navigation }, [navigation])
    return (
      <SharedElement id="plate" layout={{ width: 118, height: 118 }} isUserInteractionEnabled={false}>
        <SplineView source={teapot} layout={{ flex: 1 }} />
      </SharedElement>
    )
  }
  function Study({ navigation }: { navigation: StackNavigationProp<Routes, 'Study'> }) {
    useLayoutEffect(() => {
      study = navigation
      mounts++
      return () => { unmounts++ }
    }, [navigation])
    return (
      <SharedElement id="plate" layout={{ flex: 1 }}>
        <SplineView source={teapot} layout={{ flex: 1 }} onLoad={() => { loads++ }} />
      </SharedElement>
    )
  }
  await render(
    <NavigationContainer onReady={() => { ready = true }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Index" component={Index} />
        <Stack.Screen name="Study" component={Study} options={{ sharedElementId: 'plate' }} />
      </Stack.Navigator>
    </NavigationContainer>,
  )
  await waitFor(() => expect(ready).toBe(true))
  const nav = index
  if (!nav) throw new Error('Index did not mount')
  nav.push('Study')
  await waitFor(() => expect(mounts).toBe(1))
  await new Promise<void>(resolve => setTimeout(resolve, 800))
  expect(unmounts).toBe(0)
  await waitFor(() => expect(loads).toBe(1))
  if (!study) throw new Error('Study did not mount')
  study.goBack()
  await waitFor(() => expect(unmounts).toBe(1), { interval: 1 })
  // The React unmount has committed, but UIKit can still be zooming out.
  nav.push('Study')
  await waitFor(() => expect(mounts).toBe(2))
  await waitFor(() => expect(loads).toBe(2))
  await new Promise<void>(resolve => setTimeout(resolve, 1200))
  expect(mounts).toBe(2)
  expect(unmounts).toBe(1)
  expect(nav.getState().routes.map(route => route.name)).toEqual(['Index', 'Study'])
})
