import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { Spline } from './Spline.nitro'
import { createElement, useCallback } from 'react'

export interface SplineViewProps extends SharedViewProps {
  /** HTTPS native export URL or resource://name for a bundled .splinecontent file. */
  source: string
  onLoad?: () => void
  onError?: (message: string) => void
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    SplineView: { view: Spline; props: Omit<SplineViewProps, 'source'> }
  }
}

const SplineHost = registerView('SplineView', () => new Spline(), {
  ...viewPropsSetters,
  onLoad: (view, listener) => { view.onLoad = listener },
  onError: (view, listener) => { view.onError = listener },
})

export function SplineView({ source, ...props }: SplineViewProps) {
  const attach = useCallback((view: Spline | null) => {
    if (!view) return
    view.source = source
    return () => { view.source = undefined }
  }, [source])
  return createElement(SplineHost, { ...props, ref: attach })
}
