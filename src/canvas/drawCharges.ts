import type { Charge } from '../types/Charge';
import type { Vector2 } from '../types/vectors';

export function drawCharges(
  ctx: CanvasRenderingContext2D,
  charges: readonly Charge[],
  toCanvas: (charge: Charge) => Vector2,
  selectedId: number | undefined,
  showLabels: boolean,
) {
  const palette = getComputedStyle(ctx.canvas);
  const positive = palette.getPropertyValue('--positive').trim() || '#e34459';
  const negative = palette.getPropertyValue('--negative').trim() || '#2973df';
  ctx.save();
  ctx.textAlign = 'center';

  charges.forEach((charge) => {
    const { x: px, y: py } = toCanvas(charge);
    const color = charge.q > 0 ? positive : negative;
    const gradient = ctx.createRadialGradient(px - 6, py - 8, 1, px, py, 18);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, charge.q > 0 ? '#a51d36' : '#174b9d');

    ctx.beginPath();
    ctx.arc(px, py, 18, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.fill();
    ctx.shadowBlur = 0;

    if (charge.id === selectedId) {
      ctx.beginPath();
      ctx.arc(px, py, 22, 0, Math.PI * 2);
      ctx.strokeStyle = '#1f2933';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = 'white';
    ctx.font = 'bold 22px Arial';
    ctx.fillText(charge.q > 0 ? '+' : '−', px, py + 7);

    if (showLabels) {
      ctx.fillStyle = '#1f2933';
      ctx.font = 'bold 13px Arial';
      ctx.fillText(`q${charge.id} · ${charge.q > 0 ? '+' : ''}${charge.q} µC`, px, py - 29);
    }
  });

  ctx.restore();
}
