import * as THREE from 'three';

/** Pointer/touch raycasting, hover affordance, orbit gestures and artifact selection. */
export class ArtifactInteractor {
  constructor({ canvas, camera, artifacts, activeIndex, enabled, locked, onInspect, onSwipe, gsap, reducedMotion }) {
    Object.assign(this, { canvas, camera, artifacts, activeIndex, enabled, locked, onInspect, onSwipe, gsap, reducedMotion });
    this.raycaster = new THREE.Raycaster(); this.raycaster.params.Points.threshold = .12;
    this.pointer = new THREE.Vector2(); this.drag = null; this.hovered = null;
    this.down = this.onPointerDown.bind(this); this.move = this.onPointerMove.bind(this);
    this.up = this.onPointerUp.bind(this); this.cancel = this.onPointerCancel.bind(this);
    canvas.addEventListener('pointerdown', this.down); canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up); canvas.addEventListener('pointercancel', this.cancel);
  }
  hit(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -((event.clientY - rect.top) / rect.height * 2 - 1));
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const root = this.artifacts[this.activeIndex()];
    return root ? this.raycaster.intersectObject(root, true)[0] || null : null;
  }
  onPointerDown(event) {
    if (!this.enabled() || this.locked()) return;
    this.canvas.setPointerCapture?.(event.pointerId);
    this.drag = { x: event.clientX, y: event.clientY, originX: event.clientX, originY: event.clientY,
      type: event.pointerType, moved: false, scrolling: false };
  }
  onPointerMove(event) {
    if (this.drag) {
      const dx = event.clientX - this.drag.x, dy = event.clientY - this.drag.y;
      if (this.drag.type === 'touch' && !this.drag.scrolling && Math.abs(event.clientY - this.drag.originY) > 30 &&
        Math.abs(event.clientY - this.drag.originY) > Math.abs(event.clientX - this.drag.originX) * 1.15) {
        this.drag.scrolling = this.drag.moved = true;
        this.onSwipe(event.clientY < this.drag.originY ? 1 : -1);
        return;
      }
      if (this.drag.scrolling) return;
      const root = this.artifacts[this.activeIndex()];
      if (root) {
        root.userData.userRotation = (root.userData.userRotation || 0) + dx * .008;
        root.rotation.x = THREE.MathUtils.clamp(root.rotation.x + dy * .004, -.65, .65);
      }
      this.drag.x = event.clientX; this.drag.y = event.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 1) this.drag.moved = true;
      return;
    }
    if (!this.enabled() || this.locked()) return;
    const hit = this.hit(event); this.canvas.style.cursor = hit ? 'grab' : 'default';
    const next = hit ? this.artifacts[this.activeIndex()] : null;
    if (next !== this.hovered) {
      if (this.hovered) this.gsap.to(this.hovered.scale, { x:1,y:1,z:1,duration:this.reducedMotion ? .05 : .35 });
      this.hovered = next;
      if (next) this.gsap.to(next.scale, { x:1.035,y:1.035,z:1.035,duration:this.reducedMotion ? .05 : .35 });
    }
  }
  onPointerUp(event) {
    if (!this.drag) return;
    const { moved, scrolling } = this.drag; this.drag = null;
    if (!moved && !scrolling && this.enabled() && !this.locked() && this.hit(event)) this.onInspect();
  }
  onPointerCancel() { this.drag = null; }
  dispose() {
    this.canvas.removeEventListener('pointerdown', this.down); this.canvas.removeEventListener('pointermove', this.move);
    this.canvas.removeEventListener('pointerup', this.up); this.canvas.removeEventListener('pointercancel', this.cancel);
  }
}
