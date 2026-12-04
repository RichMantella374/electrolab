import type { Vector2 } from '../types/vectors';
import { PLANE_WIDTH, PLANE_HEIGHT } from './canvasResolution';
import type { PlanePalette } from './planePalette';

type Box = { x: number; y: number; width: number; height: number };
export const labelPriority = {
  selectedMarker: 10, selectedResult: 9, axis: 8, marker: 7, result: 6,
  selectedContribution: 5, selectedDistance: 4, geometry: 3, contribution: 2, tick: 1,
};

type Label = {
  shortText?: string;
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
  const shafts: { start: Vector2; end: Vector2; direction: Vector2 }[] = [];

  function visible({ x, y }: Vector2) {
    return x >= 0 && x <= PLANE_WIDTH && y >= 0 && y <= PLANE_HEIGHT;
  }

  return {
    visible,
    reserve({ x, y }: Vector2, radius: number) {
      occupied.push({ x: x - radius, y: y - radius, width: 2 * radius, height: 2 * radius });
    },
    reserveShaft(start: Vector2, end: Vector2, direction: Vector2) {
      shafts.push({ start, end, direction });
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
        const height = size + (label.plain ? 4 : 9);

        function findBox(value: string) {
          const width = Math.ceil(ctx.measureText(value).width) + (label.plain ? 4 : 14);
          if (width > PLANE_WIDTH - 8 || height > PLANE_HEIGHT - 8) return undefined;

          const candidates = label.positions.map(({ x, y }) => ({
            x: Math.min(PLANE_WIDTH - width - 4, Math.max(4, x - width / 2)),
            y: Math.min(PLANE_HEIGHT - height - 4, Math.max(4, y - height / 2)),
            width, height,
          }));
          return candidates.find(candidate => {
            if (label.vector && nearLine(candidate, label.vector.origin, label.vector.direction, 5)) return false;
            if (shafts.some(({ start, end, direction }) =>
              candidate.x <= Math.max(start.x, end.x) + 4 && candidate.x + width >= Math.min(start.x, end.x) - 4 &&
              candidate.y <= Math.max(start.y, end.y) + 4 && candidate.y + height >= Math.min(start.y, end.y) - 4 &&
              nearLine(candidate, start, direction, 4)
            )) return false;
            return !occupied.some(other =>
              candidate.x < other.x + other.width + 2 && candidate.x + width + 2 > other.x &&
              candidate.y < other.y + other.height + 2 && candidate.y + height + 2 > other.y
            );
          });
        }

        let text = label.text;
        let box = findBox(text);
        if (!box && label.shortText) {
          text = label.shortText;
          box = findBox(text);
        }
        if (!box) continue;
        occupied.push(box);

        if (!label.plain) {
          ctx.beginPath();
          ctx.roundRect(box.x, box.y, box.width, box.height, 5);
          ctx.fillStyle = palette.chip;
          ctx.fill();
          ctx.strokeStyle = label.color ?? palette.chipBorder;
          ctx.stroke();
        }
        ctx.fillStyle = label.color ?? palette.text;
        ctx.fillText(text, box.x + box.width / 2, box.y + box.height / 2);
      }

      ctx.restore();
    },
  };
}

function nearLine(box: Box, origin: Vector2, direction: Vector2, padding: number) {
  const dx = box.x + box.width / 2 - origin.x;
  const dy = box.y + box.height / 2 - origin.y;
  const distance = Math.abs(dx * direction.y - dy * direction.x);
  const clearance = (Math.abs(direction.y) * box.width + Math.abs(direction.x) * box.height) / 2 + padding;
  return distance < clearance;
}

export function markerLabelPositions(x: number, y: number) {
  return [
    { x, y: y - 38 }, { x, y: y + 38 },
    { x: x + 62, y }, { x: x - 62, y },
    { x: x + 38, y: y - 50 }, { x: x - 38, y: y - 50 },
    { x: x + 38, y: y + 50 }, { x: x - 38, y: y + 50 },
    { x, y: y - 66 }, { x, y: y + 66 },
  ];
}

export type CanvasLabels = ReturnType<typeof createCanvasLabels>;

export function vectorLabelPositions(start: Vector2, end: Vector2, direction: Vector2, side: number) {
  const perpendicular = { x: -direction.y, y: direction.x };
  return [0.72, 0.45, 0.93].flatMap(t => [side, -side].flatMap(sign => [22, 40, 62, 78].map(offset => ({
    x: start.x + (end.x - start.x) * t + perpendicular.x * offset * sign,
    y: start.y + (end.y - start.y) * t + perpendicular.y * offset * sign,
  }))));
}
