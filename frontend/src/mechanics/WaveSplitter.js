import { GameConfig } from '../game/GameConfig.js';

export class WaveSplitter {
  constructor({ id, nodeId, x, y, phaseShift = Math.PI, amplitudeFactor = 1.0, locked = false }) {
    this.id = id;
    this.nodeId = nodeId;
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.phaseShift = phaseShift;
    this.amplitudeFactor = amplitudeFactor;
    this.locked = locked;
    this.selected = false;
    this.rotation = 0;
  }

  moveTo(node) {
    this.nodeId = node.id;
    this.targetX = node.x;
    this.targetY = node.y;
  }

  update(dt) {
    this.x += (this.targetX - this.x) * Math.min(1, dt * 14);
    this.y += (this.targetY - this.y) * Math.min(1, dt * 14);
    this.rotation += dt * (this.selected ? 2.2 : 0.8);
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.shadowColor = this.selected ? GameConfig.COLORS.REWARD_GOLD : GameConfig.COLORS.INTERFEROMETER_VIOLET;
    ctx.shadowBlur = this.selected ? 18 : 12;

    ctx.fillStyle = GameConfig.COLORS.INTERFEROMETER_VIOLET;
    ctx.strokeStyle = this.selected ? GameConfig.COLORS.REWARD_GOLD : GameConfig.COLORS.WHITE;
    ctx.lineWidth = this.selected ? 3 : 2;

    // Diamond crystal splitter
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = GameConfig.COLORS.WHITE;
    ctx.fill();

    ctx.restore();
  }
}
