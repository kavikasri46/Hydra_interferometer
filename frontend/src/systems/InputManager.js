export class InputManager {
  constructor(engine, callbacks = {}) {
    this.engine = engine;
    this.callbacks = callbacks;
    this.dragging = false;
    this.pointerId = null;

    this._onPointerDown = (e) => this.handlePointerDown(e);
    this._onPointerMove = (e) => this.handlePointerMove(e);
    this._onPointerUp = (e) => this.handlePointerUp(e);
    this._onKeyDown = (e) => this.handleKeyDown(e);

    const canvas = this.engine.canvas;
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);
  }

  handlePointerDown(e) {
    if (!this.engine.state.isPlaying()) return;
    this.pointerId = e.pointerId;
    this.dragging = true;
    const pos = this.engine.screenToLogical(e.clientX, e.clientY);
    this.callbacks.onPointerDown?.(pos);
  }

  handlePointerMove(e) {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    if (!this.engine.state.isPlaying()) return;
    const pos = this.engine.screenToLogical(e.clientX, e.clientY);
    this.callbacks.onPointerMove?.(pos);
  }

  handlePointerUp(e) {
    if (!this.dragging || e.pointerId !== this.pointerId) return;
    this.dragging = false;
    this.pointerId = null;
    if (!this.engine.state.isPlaying()) return;
    const pos = this.engine.screenToLogical(e.clientX, e.clientY);
    this.callbacks.onPointerUp?.(pos);
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') {
      this.callbacks.onPauseToggle?.();
      return;
    }
    if (!this.engine.state.isPlaying()) return;

    if (e.key === 'r' || e.key === 'R') {
      this.callbacks.onRestart?.();
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      this.callbacks.onDirectionalMove?.(0, -1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      this.callbacks.onDirectionalMove?.(0, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.callbacks.onDirectionalMove?.(-1, 0);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.callbacks.onDirectionalMove?.(1, 0);
    } else if (e.key === ' ') {
      this.callbacks.onConfirm?.();
    }
  }

  destroy() {
    const canvas = this.engine.canvas;
    canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
  }
}
