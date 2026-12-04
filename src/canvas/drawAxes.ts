import { labelPriority } from './canvasLabels';
import type { CanvasLabels } from './canvasLabels';
import type { PlanePalette } from './planePalette';
import type { Dimension } from '../geometry/presets';
import type { Viewport } from './viewport';

export function drawAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  view: Viewport,
  dimension: Dimension,
  palette: PlanePalette,
  labels: CanvasLabels,
) {
  const { originX, originY, scale } = view;
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, palette.background);
  background.addColorStop(1, palette.surface);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // Divisiones menores: un metro; cada dos metros cuando el zoom esta muy alejado.
  const stepMeters = scale < 35 ? 2 : 1;
  const step = stepMeters * scale;
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  const startX = ((originX % step) + step) % step;
  const startY = ((originY % step) + step) % step;
  for (let x = startX; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = startY; dimension === '2D' && y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = palette.axis;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, originY);
  ctx.lineTo(width, originY);
  if (dimension === '2D') {
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
  }
  ctx.stroke();

  function label(text: string, x: number, y: number, axis = false) {
    labels.add({ text, positions: [{ x, y }], priority: axis ? labelPriority.axis : labelPriority.tick, size: 14, plain: !axis });
  }

  const minX = Math.ceil((0 - originX) / step);
  const maxX = Math.floor((width - originX) / step);
  for (let i = minX; i <= maxX; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originY >= 0 && originY <= height) {
      const px = originX + i * step;
      label(String(meters), px, originY + 20);
    }
  }
  const minY = Math.ceil((originY - height) / step);
  const maxY = Math.floor(originY / step);
  for (let i = minY; dimension === '2D' && i <= maxY; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originX >= 0 && originX <= width) {
      const py = originY - i * step;
      label(String(meters), originX - 20, py + 4);
    }
  }

  label('x (m)', width - 34, originY - 17, true);
  if (dimension === '2D') label('y (m)', originX + 34, 20, true);
}
