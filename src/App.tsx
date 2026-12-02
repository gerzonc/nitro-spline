import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { createStackNavigator, NavigationContainer, SharedElement, type StackNavigationProp } from 'nitro-ui-navigation'
import { ScrollView, ScrollViewContent, TapGestureRecognizer, Text, View, useColorScheme, useSafeAreaInsets } from 'nitro-ui-renderer'
import { SplineView } from 'nitro-ui-spline'
import { LiquidGlassView, isLiquidGlassSupported } from 'nitro-ui-glass'
import { suzanne, teapot } from './scene'

const studies = {
  suzanne: {
    plate: '01', title: 'Suzanne', medium: 'Sculpture', url: suzanne,
  },
  teapot: {
    plate: '02', title: 'Utah teapot', medium: 'Ceramic', url: teapot,
  },
} as const
type StudyId = keyof typeof studies
const ids: StudyId[] = ['suzanne', 'teapot']
type Routes = { Index: undefined; Study: { id: StudyId } }
const Stack = createStackNavigator<Routes>()
const palettes = {
  light: {
    ink: '#262822', paper: '#f7f5ec', muted: '#54584e', chip: '#e7e7db',
    hero: '#262822', headline: '#f7f5ec', accent: '#d4ed91', intro: '#dddfd1',
    tint: { suzanne: '#ffe2c8', teapot: '#e1e6ff' },
  },
  dark: {
    ink: '#f4f3eb', paper: '#141610', muted: '#c1c5b6', chip: '#30332a',
    hero: '#292e21', headline: '#f4f3eb', accent: '#c6e686', intro: '#d2d7c7',
    tint: { suzanne: '#443227', teapot: '#2d3449' },
  },
}

function usePalette() {
  return palettes[useColorScheme()]
}
const Collection = createContext<{ saved: StudyId[]; toggle: (id: StudyId) => void }>({ saved: [], toggle() {} })

// Keep the native recognizer stable when the action's closure hasn't changed.
function useTap(action: () => void) {
  return useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = action
    return [tap]
  }, [action])
}

function Chip({ label, active, action }: { label: string; active?: boolean; action: () => void }) {
  const gestures = useTap(action)
  const { ink, paper, chip } = usePalette()
  return (
    <LiquidGlassView interactive tintColor={active ? ink : undefined}
      gestureRecognizers={gestures} layout={{ minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' }}
      style={{ background: isLiquidGlassSupported ? undefined : active ? ink : chip, cornerRadius: 22 }}>
      <Text fontSize={15} fontWeight="semibold" color={active ? paper : ink}>{label}</Text>
    </LiquidGlassView>
  )
}

function Eyebrow({ children }: { children: string }) {
  const { muted } = usePalette()
  return <Text fontWeight="bold" fontSize={12} color={muted}>{children}</Text>
}

function Page({ children }: { children: ReactNode }) {
  const { paper } = usePalette()
  const safe = useSafeAreaInsets()
  return (
    <View style={{ background: paper }} layout={{ flex: 1, paddingTop: safe.top }}>
      <ScrollView contentInsetAdjustmentBehavior="never">
        <ScrollViewContent layout={{ alignItems: 'center', paddingTop: 14, paddingBottom: safe.bottom + 24 }}>
          <View layout={{ width: '100%', maxWidth: 680, paddingHorizontal: 20, gap: 16 }}>
            {children}
          </View>
        </ScrollViewContent>
      </ScrollView>
    </View>
  )
}

function SharedModel({ id, preview = false, onLoad, onError }: {
  id: StudyId
  preview?: boolean
  onLoad?: () => void
  onError?: (message: string) => void
}) {
  const { tint } = usePalette()
  return (
    <SharedElement id={`plate-${id}`} layout={preview ? { width: 118, height: 118 } : { flex: 1 }}
      isUserInteractionEnabled={!preview}>
      <SplineView source={studies[id].url} layout={{ flex: 1, overflow: 'hidden' }}
        style={{ background: tint[id], cornerRadius: preview ? 12 : 18 }}
        onLoad={onLoad} onError={onError} />
    </SharedElement>
  )
}

function Card({ id, open }: { id: StudyId; open: (id: StudyId) => void }) {
  const { ink, tint } = usePalette()
  const item = studies[id]
  const gestures = useTap(useCallback(() => open(id), [open, id]))
  return (
    <View gestureRecognizers={gestures} style={{ background: tint[id], cornerRadius: 20 }}
      layout={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12 }}>
      <SharedModel id={id} preview />
      <View layout={{ flex: 1, gap: 7 }}>
        <Eyebrow>{`PLATE ${item.plate}   /   ${item.medium.toUpperCase()}`}</Eyebrow>
        <Text fontSize={25} fontWeight="bold" color={ink}>{item.title}</Text>
        <Text fontSize={15} color={ink}>Open study  ↗</Text>
      </View>
    </View>
  )
}

function Index({ navigation }: { navigation: StackNavigationProp<Routes, 'Index'> }) {
  const { hero, headline, accent, intro, muted } = usePalette()
  const { saved } = useContext(Collection)
  const [onlySaved, setOnlySaved] = useState(false)
  const open = useCallback((id: StudyId) => navigation.push('Study', { id }), [navigation])
  const showAll = useCallback(() => setOnlySaved(false), [])
  const showSaved = useCallback(() => setOnlySaved(true), [])
  const visible = onlySaved ? ids.filter(id => saved.includes(id)) : ids
  return (
    <Page>
      <View layout={{ alignItems: 'flex-end' }}><Eyebrow>ISSUE  /  001</Eyebrow></View>
      <View style={{ background: hero, cornerRadius: 22 }} layout={{ padding: 24, gap: 12 }}>
        <Text color={accent} fontSize={13} fontWeight="bold">FIELD GUIDE    /    INTERACTIVE 3D</Text>
        <Text color={headline} fontSize={46} fontWeight="bold">{'Objects\nin motion.'}</Text>
        <Text color={intro} fontSize={16}>A sculpted monkey and a glazed teapot. Open a plate to explore the geometry from every angle.</Text>
      </View>
      <View layout={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="All plates" active={!onlySaved} action={showAll} />
        <Chip label={`Saved · ${saved.length}`} active={onlySaved} action={showSaved} />
      </View>
      {visible.map(id => <Card key={id} id={id} open={open} />)}
      {!visible.length && <Text color={muted}>No saved plates yet. Open a study and tap Save plate to keep it here.</Text>}
      <Eyebrow>SPLINE     ×     NITROUI</Eyebrow>
    </Page>
  )
}

function Stage({ id }: { id: StudyId }) {
  const { ink, muted, tint } = usePalette()
  const item = studies[id]
  const [status, setStatus] = useState('Loading scene…')
  return (
    <View layout={{ flex: 1, gap: 8 }}>
      <SharedModel id={id} onLoad={() => setStatus('')} onError={setStatus} />
      <View style={{ background: tint[id], cornerRadius: 20 }} layout={{ padding: 16, gap: 6 }}>
        <Eyebrow>{`PLATE ${item.plate}   /   ${item.medium.toUpperCase()}`}</Eyebrow>
        <Text color={ink} fontSize={30} fontWeight="bold">{item.title}</Text>
        <Text color={ink} fontSize={16}>Drag to turn. Pinch to zoom.</Text>
      </View>
      <Text color={muted} fontSize={14} layout={{ minHeight: 17 }}>{status}</Text>
    </View>
  )
}

function Study({ route }: { route: { params: Routes['Study'] } }) {
  const { paper } = usePalette()
  const { id } = route.params
  const { saved, toggle } = useContext(Collection)
  const pinned = saved.includes(id)
  const save = useCallback(() => toggle(id), [toggle, id])
  const safe = useSafeAreaInsets()
  return (
    <View style={{ background: paper }} layout={{ flex: 1, alignItems: 'center', paddingTop: safe.top, paddingBottom: safe.bottom }}>
      <View layout={{ flex: 1, width: '100%', maxWidth: 680, paddingHorizontal: 20, paddingVertical: 10, gap: 10 }}>
        <Stage id={id} />
        <Chip label={pinned ? 'Saved ✓' : 'Save plate'} active={pinned} action={save} />
      </View>
    </View>
  )
}

export function App() {
  const [saved, setSaved] = useState<StudyId[]>([])
  const toggle = useCallback((id: StudyId) => {
    setSaved(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  }, [])
  const collection = useMemo(() => ({ saved, toggle }), [saved, toggle])
  return (
    <Collection.Provider value={collection}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Index" screenOptions={{ headerShown: true }}>
          <Stack.Screen name="Index" component={Index} options={{ title: 'Form Archive' }} />
          <Stack.Screen name="Study" component={Study} options={({ route }) => ({
            title: '',
            sharedElementId: `plate-${route.params.id}`,
          })} />
        </Stack.Navigator>
      </NavigationContainer>
    </Collection.Provider>
  )
}
