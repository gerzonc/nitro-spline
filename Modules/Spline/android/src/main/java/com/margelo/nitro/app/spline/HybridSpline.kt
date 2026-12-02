package com.margelo.nitro.app.spline

import android.net.Uri
import android.widget.FrameLayout
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState
import design.spline.runtime.SplineView
import design.spline.runtime.SplineViewError

class HybridSpline private constructor(
  private val container: FrameLayout,
  override val nativeState: ViewState,
) : HybridSplineSpec(), NativeView, ViewOperations by nativeState {
  private var player: SplineView? = null
  private var generation = 0
  override var onLoad: Callback<() -> Unit>? = null
  override var onError: Callback<(String) -> Unit>? = null

  init {
    nativeState.bind(this)
  }

  override var source: String? = null
    set(value) {
      if (field == value) return
      field = value
      clearPlayer()
      if (value == null) return
      val request = generation
      container.post {
        if (request != generation) return@post
        val context = container.context
        val resourceId = if (value.startsWith("resource://")) {
          val name = value.removePrefix("resource://")
          if (!name.matches(Regex("[a-z][a-z0-9_]*"))) {
            onError?.callOnUI("Invalid bundled scene name.")
            return@post
          }
          val id = context.resources.getIdentifier(name, "raw", context.packageName)
          if (id == 0) {
            onError?.callOnUI("Bundled scene not found: $name")
            return@post
          }
          id
        } else {
          val uri = Uri.parse(value)
          if (!uri.scheme.equals("https", ignoreCase = true) || uri.host.isNullOrEmpty()) {
            onError?.callOnUI("Expected an HTTPS native scene URL or resource://name.")
            return@post
          }
          null
        }
        val scene = SplineView(context)
        player = scene
        container.addView(scene)
        val complete: () -> Unit = { if (request == generation) onLoad?.callOnUI() }
        val failed: (SplineViewError) -> Unit = { if (request == generation) onError?.callOnUI(it.toString()) }
        if (resourceId != null) scene.loadResource(resourceId, complete, failed)
        else scene.loadUrl(value, complete, failed)
      }
    }

  private fun clearPlayer() {
    generation++
    player?.release()
    container.removeAllViews()
    player = null
  }

  override fun dispose() {
    clearPlayer()
    onError = null
    onLoad = null
    super.dispose()
  }

  companion object : HybridSplineSpec.Companion {
    override fun constructor(): HybridSpline {
      val container = FrameLayout(AndroidHost.context)
      return HybridSpline(container, ViewState(container))
    }
  }
}
