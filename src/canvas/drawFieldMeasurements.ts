import type { FieldLayers, FieldMeasurement } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';
import type { PlanePalette } from './planePalette';

export const MEASUREMENT_HIT_RADIUS = 12;

export function drawFieldMeasurements(
  ctx: CanvasRenderingContext2D,
  measurements: readonly FieldMeasurement[],
  selectedId: number | null,
  layers: FieldLayers,
  project: (point: Vector2) => Vector2,
  palette: PlanePalette,
  draggingId?: number,
  rejected = false,
) {
  const vectors = measurements.flatMap(({ point, result }) => {
    if (!result.ok) return [];
    return [
      ...result.contributions.map(({ sourceId, field, magnitude: size }) => ({ field, size, label: `E · q${sourceId}`, total: false })),
      { field: result.total, size: result.magnitude, label: 'E total', total: true },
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

    if (length >= 32) {
      const side = total || lane < 0 ? -1 : 1;
      const labelX = endX - 16 * ux - 10 * side * uy;
      const labelY = endY - 16 * uy + 10 * side * ux;
      ctx.font = total ? 'bold 13px Arial' : '12px Arial';
      ctx.strokeStyle = palette.chip;
      ctx.lineWidth = 4;
      ctx.strokeText(label, labelX, labelY);
      ctx.fillStyle = color;
      ctx.fillText(label, labelX, labelY);
    }
  }

  for (const { point } of measurements) {
    const { x, y } = project(point);
    const dragging = point.id === draggingId;
    const radius = dragging ? 11 : point.id === selectedId ? 9 : 7;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - radius, y);
    ctx.closePath();
    ctx.fillStyle = palette.chip;
    ctx.fill();
    ctx.strokeStyle = dragging && rejected ? palette.dragRejected : palette.fieldTotal;
    ctx.lineWidth = point.id === selectedId ? 3 : 2;
    ctx.stroke();

    if (layers.labels) {
      const label = `P${point.id}`;
      const labelY = y >= 22 ? y - 16 : y + 16;
      ctx.font = 'bold 14px Arial';
      ctx.strokeStyle = palette.chip;
      ctx.lineWidth = 4;
      ctx.strokeText(label, x, labelY);
      ctx.fillStyle = palette.fieldTotal;
      ctx.fillText(label, x, labelY);
    }
  }

  ctx.restore();
}
