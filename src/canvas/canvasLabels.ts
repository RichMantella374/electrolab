import type { Vector2 } from '../types/vectors';
import { PLANE_WIDTH, PLANE_HEIGHT } from './canvasResolution';
import type { PlanePalette } from './planePalette';

type Box = { x: number; y: number; width: number; height: number };
type Label = {
  text: string;
  positions: Vector2[];
  priority: number;
  color?: string;
  size?: number;
  plain?: boolean;
  vector?: { origin: Vector2; direction: Vector2 };
};

export function createCanvasLabels(ctx: CanvasRenderingContext2D, palette: PlanePalette, scale: number) {
  const labels: Label[] = [];
  const occupied: Box[] = [];

  function visible({ x, y }: Vector2) {
    return x >= 0 && x <= PLANE_WIDTH && y >= 0 && y <= PLANE_HEIGHT;
  }

  return {
    visible,
    reserve({ x, y }: Vector2, radius: number) {
      occupied.push({ x: x - radius, y: y - radius, width: 2 * radius, height: 2 * radius });
    },
    add(label: Label) {
      labels.push(label);
    },
    paint() {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 1;

      for (const label of labels.sort((a, b) => b.priority - a.priority)) {
        const size = Math.round((label.size ?? 15) * scale);
        ctx.font = `600 ${size}px system-ui, sans-serif`;
        const width = Math.ceil(ctx.measureText(label.text).width) + (label.plain ? 4 : 14);
        const height = size + (label.plain ? 4 : 9);
        if (width > PLANE_WIDTH - 8) continue;

        const candidates = label.positions.map(({ x, y }) => ({
          x: Math.min(PLANE_WIDTH - width - 4, Math.max(4, x - width / 2)),
          y: Math.min(PLANE_HEIGHT - height - 4, Math.max(4, y - height / 2)),
          width, height,
        }));
        const box = candidates.find(candidate => {
          if (label.vector) {
            const { origin, direction } = label.vector;
            const dx = candidate.x + width / 2 - origin.x;
            const dy = candidate.y + height / 2 - origin.y;
            const distance = Math.abs(dx * direction.y - dy * direction.x);
            const clearance = (Math.abs(direction.y) * width + Math.abs(direction.x) * height) / 2 + 5;
            if (distance < clearance) return false;
          }
          return !occupied.some(other =>
            candidate.x < other.x + other.width + 2 && candidate.x + width + 2 > other.x &&
            candidate.y < other.y + other.height + 2 && candidate.y + height + 2 > other.y
          );
        });
        if (!box) continue;
        occupied.push(box);

        if (!label.plain) {
          ctx.beginPath();
          ctx.roundRect(box.x, box.y, width, height, 5);
          ctx.fillStyle = palette.chip;
          ctx.fill();
          ctx.strokeStyle = label.color ?? palette.chipBorder;
          ctx.stroke();
        }
        ctx.fillStyle = label.color ?? palette.text;
        ctx.fillText(label.text, box.x + width / 2, box.y + height / 2);
      }

      ctx.restore();
    },
  };
}

export type CanvasLabels = ReturnType<typeof createCanvasLabels>;

export function vectorLabelPositions(start: Vector2, end: Vector2, direction: Vector2, side: number) {
  const perpendicular = { x: -direction.y, y: direction.x };
  return [0.72, 0.45, 0.93].flatMap(t => [side, -side].flatMap(sign => [22, 40, 62, 78].map(offset => ({
    x: start.x + (end.x - start.x) * t + perpendicular.x * offset * sign,
    y: start.y + (end.y - start.y) * t + perpendicular.y * offset * sign,
  }))));
}
