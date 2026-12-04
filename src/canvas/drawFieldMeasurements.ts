import { labelPriority, markerLabelPositions, vectorLabelPositions } from './canvasLabels';
import type { CanvasLabels } from './canvasLabels';
import type { FieldLayers, FieldMeasurement } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';
import type { PlanePalette } from './planePalette';

export const MEASUREMENT_HIT_RADIUS = 17;

export function drawFieldMeasurements(
  ctx: CanvasRenderingContext2D,
  measurements: readonly FieldMeasurement[],
  selectedId: number | null,
  layers: FieldLayers,
  project: (point: Vector2) => Vector2,
  palette: PlanePalette,
  annotations: CanvasLabels,
  symbolScale: number,
  draggingId?: number,
  rejected = false,
) {
  const vectors = measurements.flatMap(({ point, result }) => {
    if (!result.ok) return [];
    return [
      ...result.contributions.map(({ sourceId, field, magnitude: size }) => ({
        field, size, label: `E · q${sourceId} → P${point.id}`, shortLabel: `E · q${sourceId}`, total: false, pointId: point.id,
      })),
      { field: result.total, size: result.magnitude, label: `E total · P${point.id}`, shortLabel: `E(P${point.id})`, total: true, pointId: point.id },
    ].flatMap(vector => vector.size > 0 ? [{ ...vector, origin: project(point) }] : []);
  });

  const max = vectors.reduce((largest, vector) => Math.max(largest, vector.size), 0);
  const prior: typeof vectors = [];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  for (const vector of vectors) {
    const { field, origin, size, total, label } = vector;
    if (!(total ? layers.total : layers.individual)) continue;

    const ux = field.x / size;
    const uy = -field.y / size;
    const parallel = prior.filter(other => other.origin.x === origin.x && other.origin.y === origin.y &&
      ux * (other.field.x / other.size) - uy * (other.field.y / other.size) > 0.98).length;
    prior.push(vector);
    const lane = Math.min(15, Math.ceil(parallel / 2) * 7) * (parallel % 2 ? 1 : -1);
    const startX = origin.x + 13 * ux - lane * uy;
    const startY = origin.y + 13 * uy + lane * ux;
    const length = Math.max(12, 100 * Math.sqrt(size / max));
    const endX = startX + length * ux;
    const endY = startY + length * uy;
    const head = total ? 9 : 6;
    const color = total ? palette.fieldTotal : palette.fieldIndividual;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.moveTo(endX - head * ux - head * uy / 2, endY - head * uy + head * ux / 2);
    ctx.lineTo(endX, endY);
    ctx.lineTo(endX - head * ux + head * uy / 2, endY - head * uy - head * ux / 2);
    ctx.strokeStyle = palette.chip;
    ctx.lineWidth = total ? 6 : 4;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = total ? 3 : 1.75;
    ctx.stroke();

    const start = { x: startX, y: startY };
    const end = { x: endX, y: endY };
    annotations.reserveShaft(start, end, { x: ux, y: uy });
    const selected = vector.pointId === selectedId;
    if (length >= 32 && (annotations.visible(start) || annotations.visible(end))) {
      annotations.add({
        text: label, color, size: 15,
        shortText: total || selected ? vector.shortLabel : undefined,
        priority: total ? (selected ? labelPriority.selectedResult : labelPriority.result)
          : (selected ? labelPriority.selectedContribution : labelPriority.contribution),
        vector: { origin: start, direction: { x: ux, y: uy } },
        positions: vectorLabelPositions(start, end, { x: ux, y: uy }, total || lane < 0 ? -1 : 1),
      });
    }
  }

  for (const { point } of measurements) {
    const { x, y } = project(point);
    const dragging = point.id === draggingId;
    const selected = point.id === selectedId;
    const radius = dragging ? 14 : 12;
    annotations.reserve({ x, y }, radius + (selected ? 7 : 2));
    if (selected || dragging) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
      ctx.strokeStyle = dragging && rejected ? palette.dragRejected : palette.fieldTotal;
      ctx.lineWidth = dragging ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - radius, y);
    ctx.closePath();
    ctx.fillStyle = '#ffd078';
    ctx.fill();
    ctx.strokeStyle = dragging && rejected ? palette.dragRejected : palette.fieldTotal;
    ctx.lineWidth = point.id === selectedId ? 3 : 2;
    ctx.stroke();

    if (symbolScale >= 0.54) {
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillStyle = '#312317';
      ctx.fillText('P', x, y);
    }

    if (layers.labels && annotations.visible({ x, y })) {
      annotations.add({
        text: `P${point.id}`, color: palette.fieldTotal, priority: selected || dragging ? labelPriority.selectedMarker : labelPriority.marker,
        positions: markerLabelPositions(x, y),
      });
    }
  }

  ctx.restore();
}
