import type { CanvasLabels } from './canvasLabels';
import type { vertexAngles } from '../geometry/segments';
import { toCanvasPoint } from './viewport';
import type { Viewport } from './viewport';

export function drawVertexAngles(angles: ReturnType<typeof vertexAngles>, view: Viewport, labels: CanvasLabels) {
  for (const { vertex, direction, degrees } of angles) {
    const point = toCanvasPoint(vertex, view);
    if (!labels.visible(point)) continue;
    labels.add({
      text: Number(degrees.toFixed(1)) + '°',
      priority: 3,
      positions: [42, 60, 78].map(radius => ({
        x: point.x + radius * Math.cos(direction),
        y: point.y - radius * Math.sin(direction),
      })),
    });
  }
}
