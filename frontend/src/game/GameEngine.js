import { GameConfig } from './GameConfig.js';
import { GameState, STATES } from './GameState.js';
import { GameLoop } from './GameLoop.js';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = new GameState();
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      (dt) => this.render(dt)
    );
    this.systems = {};
    this.activeScene = null;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scaleX = w / GameConfig.LOGICAL_WIDTH;
    const scaleY = h / GameConfig.LOGICAL_HEIGHT;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (w - GameConfig.LOGICAL_WIDTH * this.scale) / 2;
    this.offsetY = (h - GameConfig.LOGICAL_HEIGHT * this.scale) / 2;
  }

  screenToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.offsetX) / this.scale,
      y: (clientY - rect.top - this.offsetY) / this.scale
    };
  }

  triggerShake(intensity = 6, duration = 0.25) {
    this.shakeIntensity = intensity;
    this.shakeTime = duration;
  }

  setScene(scene) {
    if (this.activeScene && this.activeScene.exit) {
      this.activeScene.exit();
    }
    this.activeScene = scene;
    if (this.activeScene && this.activeScene.enter) {
      this.activeScene.enter();
    }
  }

  start() {
    this.state.setState(STATES.MAIN_MENU);
    this.loop.start();
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
    if (this.activeScene && this.activeScene.update) {
      this.activeScene.update(dt);
    }
  }

  render(dt) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const bgGrad = this.ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    bgGrad.addColorStop(0, GameConfig.COLORS.ABYSSAL_INDIGO || '#081230');
    bgGrad.addColorStop(1, GameConfig.COLORS.DEEP_OCEAN);
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, w, h);

    this.ctx.save();
    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }
    this.ctx.translate(this.offsetX + sx, this.offsetY + sy);
    this.ctx.scale(this.scale, this.scale);

    if (this.activeScene && this.activeScene.render) {
      this.activeScene.render(this.ctx, dt);
    }
    this.ctx.restore();
  }

  destroy() {
    this.loop.stop();
    window.removeEventListener('resize', this._onResize);
  }
}
