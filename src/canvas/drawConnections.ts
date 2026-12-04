import { labelPriority } from './canvasLabels';
import type { CanvasLabels } from './canvasLabels';
import type { PlanePalette } from './planePalette';
import { formatLength } from '../presentation/numberFormat';
import type { Vector2 } from '../types/vectors';

type Connection = {
  start: Vector2;
  end: Vector2;
  distance: number;
  kind: 'side' | 'diagonal' | 'selection';
};

export function drawConnections(ctx: CanvasRenderingContext2D, connections: readonly Connection[], palette: PlanePalette) {
  ctx.save();
  ctx.lineWidth = 1.25;

  for (const { start, end, kind } of connections) {
    ctx.strokeStyle = palette.geometry;
    ctx.setLineDash(kind === 'side' ? [7, 3] : kind === 'diagonal' ? [2, 5] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawDistanceLabels(connections: readonly Connection[], labels: CanvasLabels, selected?: Vector2) {
  for (const { start, end, distance } of connections) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    if (!length || !labels.visible(mid)) continue;
    labels.add({
      text: `${formatLength(distance)} m`,
      priority: selected && ((selected.x === start.x && selected.y === start.y) ||
        (selected.x === end.x && selected.y === end.y)) ? labelPriority.selectedDistance : labelPriority.geometry,
      positions: [20, -20, 39, -39, 58, -58].flatMap(offset => [0, -0.2, 0.2].map(t => ({
        x: mid.x - dy / length * offset + t * dx,
        y: mid.y + dx / length * offset + t * dy,
      }))),
    });
  }
}
