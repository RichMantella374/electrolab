import type { PlanePalette } from './planePalette';
import type { vertexAngles } from '../geometry/segments';
import { toCanvasPoint } from './viewport';
import type { Viewport } from './viewport';

export function drawVertexAngles(
  ctx: CanvasRenderingContext2D,
  angles: ReturnType<typeof vertexAngles>,
  view: Viewport,
  palette: PlanePalette,
) {
  ctx.save();
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = palette.chip;
  ctx.fillStyle = palette.text;

  for (const { vertex, direction, degrees } of angles) {
    const point = toCanvasPoint(vertex, view);
    const x = point.x + 38 * Math.cos(direction);
    const y = point.y - 38 * Math.sin(direction);
    const text = Number(degrees.toFixed(1)) + '°';
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }

  ctx.restore();
}
