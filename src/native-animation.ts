import {
  AnimationMixer,
  Box3,
  LoopOnce,
  type AnimationAction,
  type AnimationClip,
  type Object3D,
} from 'three'

export class NativeAnimation {
  readonly bounds: Box3
  readonly rest = new Map<
    Object3D,
    { position: Object3D['position']; rotation: Object3D['quaternion']; scale: Object3D['scale'] }
  >()
  readonly clips: readonly AnimationClip[]
  private readonly mixer: AnimationMixer
  private action?: AnimationAction
  private index = -1
  private seekCommand?: { time: number }
  time = 0

  constructor(
    readonly root: Object3D,
    clips: readonly AnimationClip[],
  ) {
    this.clips = clips.filter(
      (clip) => Number.isFinite(clip.duration) && clip.duration > 0 && clip.tracks.length > 0,
    )
    this.mixer = new AnimationMixer(root)
    this.bounds = new Box3().setFromObject(root)
    root.traverse((node) =>
      this.rest.set(node, {
        position: node.position.clone(),
        rotation: node.quaternion.clone(),
        scale: node.scale.clone(),
      }),
    )
  }

  private restore() {
    for (const [node, rest] of this.rest) {
      node.position.copy(rest.position)
      node.quaternion.copy(rest.rotation)
      node.scale.copy(rest.scale)
    }
  }

  leave() {
    if (!this.action) return
    this.action.stop()
    this.action = undefined
    this.index = -1
    this.time = 0
    this.seekCommand = undefined
    this.restore()
  }

  frame(index: number, seek: { time: number }, delta: number, speed: number, loop: boolean) {
    const clip = this.clips[index]
    if (!clip) return false
    if (!this.action || this.index !== index) {
      this.leave()
      // Begin from the bind pose even if the last frame was exploded or manually posed.
      this.restore()
      this.index = index
      this.action = this.mixer.clipAction(clip).reset().setLoop(LoopOnce, 1).play()
      this.action.paused = true
    }
    if (seek !== this.seekCommand) {
      this.seekCommand = seek
      this.time = Math.max(0, Math.min(clip.duration, seek.time))
      delta = 0
    }
    if (delta > 0) {
      const next = this.time + delta * speed
      this.time = loop ? next % clip.duration : Math.min(next, clip.duration)
    }
    this.action.time = this.time
    this.mixer.update(0)
    return !loop && this.time >= clip.duration
  }

  dispose() {
    this.leave()
    this.mixer.uncacheRoot(this.root)
  }
}

export const clipLabel = (clip: AnimationClip, index: number) =>
  clip.name.trim() || 'Clip ' + (index + 1)
