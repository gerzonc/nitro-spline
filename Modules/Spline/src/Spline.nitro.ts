import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'

export * from '#nitro/Spline'

@iOS({ language: 'swift', implementation: { className: 'HybridSpline' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridSpline' } })
export declare class Spline extends View {
  public constructor()
  source: string | undefined
  onLoad?: () => void
  onError?: (message: string) => void
}
