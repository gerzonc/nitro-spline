internal import NitroModules
internal import NitroUIRenderer
internal import SplineRuntime
internal import UIKit

final class HybridSpline: HybridSplineSpec {
  typealias AllowedChildrenType = Never

  let view = UIView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []
  var onLoad: (any Callback<(), Void>)?
  var onError: (any Callback<String, Void>)?
  private var player: SplineNativeView?
  private var generation = 0

  override init() throws {
    try super.init()
    view.accessibilityIdentifier = "nitro-ui-spline.viewport"
  }

  private func clearPlayer() {
    generation += 1
    player?.onComplete = nil
    player?.onError = nil
    player?.removeFromSuperview()
    player = nil
  }

  func dispose() {
    clearPlayer()
    onLoad = nil
    onError = nil
  }

  var source: String? {
    didSet {
      guard oldValue != source else { return }
      clearPlayer()
      let request = generation
      guard let requested = source else { return }
      DispatchQueue.main.async { [weak self] in
        guard let self, generation == request else { return }
        let scene = SplineNativeView(frame: view.bounds)
        scene.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        scene.isMultipleTouchEnabled = true
        scene.onComplete = { [weak self, weak scene] in
          guard let self, let scene, player === scene else { return }
          onLoad?.callAndForget(())
        }
        scene.onError = { [weak self, weak scene] error in
          guard let self, let scene, player === scene else { return }
          onError?.callAndForget(error.localizedDescription)
        }
        player = scene
        view.addSubview(scene)
        if requested.hasPrefix("resource://") {
          let name = String(requested.dropFirst("resource://".count))
          guard name.range(of: "^[a-z][a-z0-9_]*$", options: .regularExpression) != nil else {
            onError?.callAndForget("Invalid bundled scene name.")
            return
          }
          scene.load(resource: name)
        } else if let url = URL(string: requested), url.scheme?.lowercased() == "https", url.host != nil {
          scene.load(url: url)
        } else {
          onError?.callAndForget("Expected an HTTPS native scene URL or resource://name.")
        }
      }
    }
  }
}
