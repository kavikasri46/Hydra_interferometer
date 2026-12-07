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
    this.pulseTime = 0;
  }

  moveTo(node) {
    this.nodeId = node.id;
    this.targetX = node.x;
    this.targetY = node.y;
  }

  update(dt) {
    this.x += (this.targetX - this.x) * Math.min(1, dt * 14);
    this.y += (this.targetY - this.y) * Math.min(1, dt * 14);
    this.rotation += dt * (this.selected ? 2.4 : 0.95);
    this.pulseTime += dt;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Selection glowing halo ring
    if (this.selected) {
      const pulse = 1 + 0.1 * Math.sin(this.pulseTime * 5);
      ctx.save();
      ctx.rotate(-this.rotation * 0.7);
      ctx.strokeStyle = GameConfig.COLORS.REWARD_GOLD;
      ctx.shadowColor = GameConfig.COLORS.REWARD_GOLD;
      ctx.shadowBlur = 20;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Outer orbital violet/magenta ring
    ctx.save();
    ctx.rotate(-this.rotation * 0.5);
    ctx.strokeStyle = GameConfig.COLORS.NEON_MAGENTA;
    ctx.shadowColor = GameConfig.COLORS.INTERFEROMETER_VIOLET;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();

    ctx.rotate(this.rotation);
    ctx.shadowColor = this.selected ? GameConfig.COLORS.REWARD_GOLD : GameConfig.COLORS.INTERFEROMETER_VIOLET;
    ctx.shadowBlur = this.selected ? 22 : 16;

    // Faceted gradient diamond crystal
    const crystalGrad = ctx.createLinearGradient(-16, -16, 16, 16);
    crystalGrad.addColorStop(0, '#00f5ff');
    crystalGrad.addColorStop(0.5, GameConfig.COLORS.INTERFEROMETER_VIOLET);
    crystalGrad.addColorStop(1, GameConfig.COLORS.NEON_MAGENTA);

    ctx.fillStyle = crystalGrad;
    ctx.strokeStyle = this.selected ? GameConfig.COLORS.REWARD_GOLD : '#f4fbff';
    ctx.lineWidth = this.selected ? 2.8 : 2;

    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(17, 0);
    ctx.lineTo(0, 17);
    ctx.lineTo(-17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner prism facet lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(0, 17);
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();

    // Glowing core orb
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.restore();

    // Upright glowing phase shift badge
    const phaseLabel =
      Math.abs(this.phaseShift - Math.PI) < 0.05
        ? 'π'
        : Math.abs(this.phaseShift - Math.PI / 2) < 0.05
          ? 'π/2'
          : `${Math.round((this.phaseShift * 180) / Math.PI)}°`;
    ctx.save();
    ctx.translate(this.x, this.y - 25);
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = this.selected ? GameConfig.COLORS.REWARD_GOLD : '#d8fbff';
    ctx.fillText(phaseLabel, 0, 0);
    ctx.restore();
  }
}
