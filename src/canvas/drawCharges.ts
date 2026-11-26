import type { Charge } from '../types/Charge';

export function drawCharges(
  ctx: CanvasRenderingContext2D,
  charges: readonly Charge[],
  centerX: number,
  centerY: number,
  scale: number,
) {
  const palette = getComputedStyle(ctx.canvas);
  const positive = palette.getPropertyValue('--positive').trim() || '#e34459';
  const negative = palette.getPropertyValue('--negative').trim() || '#2973df';
  ctx.save();
  ctx.textAlign = 'center';

  charges.forEach((charge) => {
    const px = centerX + charge.x * scale;
    const py = centerY - charge.y * scale;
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

    ctx.fillStyle = 'white';
    ctx.font = 'bold 22px Arial';
    ctx.fillText(charge.q > 0 ? '+' : '−', px, py + 7);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 13px Arial';
    ctx.fillText(
      `${charge.q > 0 ? '+' : ''}${charge.q} µC`,
      px,
      py - 27
    );
  });

  ctx.restore();
}
