import { formatCharge } from '../presentation/numberFormat';
import { labelPriority, markerLabelPositions } from './canvasLabels';
import type { CanvasLabels } from './canvasLabels';
import type { Charge } from '../types/Charge';
import type { Vector2 } from '../types/vectors';
import { chargeAppearance } from '../types/chargeAppearance';
import type { PlanePalette, PlaneStyle } from './planePalette';

export const CHARGE_HIT_RADIUS = 23;

type ChargeOptions = {
  selectedId: number | undefined;
  draggingId?: number;
  rejected?: boolean;
  style: PlaneStyle;
  labels: boolean;
  magnitudes: boolean;
};

export function drawCharges(
  ctx: CanvasRenderingContext2D,
  charges: readonly Charge[],
  toCanvas: (charge: Charge) => Vector2,
  palette: PlanePalette,
  annotations: CanvasLabels,
  { selectedId, draggingId, rejected, style, labels, magnitudes }: ChargeOptions,
) {
  const modern = style === 'modern';
  const radius = 15;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const charge of charges) {
    const { x, y } = toCanvas(charge);
    annotations.reserve({ x, y }, 22);
    const { body, accent, sign } = chargeAppearance(charge);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.shadowColor = accent;
    ctx.shadowBlur = modern ? 10 : 4;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = modern ? accent : body;
    ctx.lineWidth = modern ? 1.5 : 2;
    ctx.stroke();

    const dragging = charge.id === draggingId;
    if (dragging || charge.id === selectedId) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = dragging ? (rejected ? palette.dragRejected : palette.net) : palette.text;
      ctx.lineWidth = dragging ? 3 : 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px Arial';
    ctx.fillText(sign, x, y + 1);

    const id = labels ? `q${charge.id}` : '';
    const value = magnitudes ? `${formatCharge(charge.q)} µC` : '';
    const label = [id, value].filter(Boolean).join(' · ');
    if (label && annotations.visible({ x, y })) {
      annotations.add({
        text: label, shortText: id || undefined,
        priority: dragging || charge.id === selectedId ? labelPriority.selectedMarker : labelPriority.marker,
        positions: markerLabelPositions(x, y),
      });
    }
  }

  ctx.restore();
}
