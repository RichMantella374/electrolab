import type { Charge } from '../types/Charge';
import type { Vector2 } from '../types/vectors';

export type ChargeStyle = 'phet' | 'exercise';

type ChargeAppearance = {
  selectedId: number | undefined;
  style: ChargeStyle;
  labels: boolean;
  magnitudes: boolean;
};

export function drawCharges(
  ctx: CanvasRenderingContext2D,
  charges: readonly Charge[],
  toCanvas: (charge: Charge) => Vector2,
  { selectedId, style, labels, magnitudes }: ChargeAppearance,
) {
  const palette = getComputedStyle(ctx.canvas);
  const positive = palette.getPropertyValue('--positive').trim() || '#e34459';
  const negative = palette.getPropertyValue('--negative').trim() || '#2973df';
  const exercise = style === 'exercise';
  const radius = exercise ? 14 : 16;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const charge of charges) {
    const { x, y } = toCanvas(charge);
    const color = charge.q > 0 ? positive : charge.q < 0 ? negative : '#526171';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = exercise ? '#ffffff' : color;
    ctx.fill();

    if (exercise) {
      ctx.strokeStyle = '#233044';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (charge.id === selectedId) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = '#1f2933';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = exercise ? '#233044' : '#ffffff';
    ctx.font = 'bold 19px Arial';
    ctx.fillText(charge.q > 0 ? '+' : charge.q < 0 ? '−' : '0', x, y + 1);

    ctx.fillStyle = '#1f2933';
    ctx.font = 'bold 14px Arial';
    if (labels) ctx.fillText(`q${charge.id}`, x, y - radius - 11);
    if (magnitudes) ctx.fillText(`${charge.q > 0 ? '+' : ''}${charge.q} µC`, x, y + radius + 11);
  }

  ctx.restore();
}
