import { labelPriority } from './canvasLabels';
import { formatAngle } from '../presentation/numberFormat';
import type { CanvasLabels } from './canvasLabels';
import type { vertexAngles } from '../geometry/segments';
import { toCanvasPoint } from './viewport';
import type { Viewport } from './viewport';

export function drawVertexAngles(angles: ReturnType<typeof vertexAngles>, view: Viewport, labels: CanvasLabels) {
  for (const { vertex, direction, degrees } of angles) {
    const point = toCanvasPoint(vertex, view);
    if (!labels.visible(point)) continue;
    labels.add({
      text: formatAngle(degrees) + '°',
      priority: labelPriority.geometry,
      positions: [42, 60, 78].flatMap(radius => [0, Math.PI / 6, -Math.PI / 6, Math.PI].map(offset => ({
        x: point.x + radius * Math.cos(direction + offset),
        y: point.y - radius * Math.sin(direction + offset),
      }))),
    });
  }
}
