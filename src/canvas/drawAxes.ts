import type { Dimension } from '../geometry/presets';
import type { Viewport } from './viewport';

export function drawAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  view: Viewport,
  dimension: Dimension,
) {
  const { originX, originY, scale } = view;
  const palette = getComputedStyle(ctx.canvas);
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#ffffff');
  background.addColorStop(1, palette.getPropertyValue('--canvas').trim() || '#f7fafc');

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // Divisiones menores: un metro; cada dos metros cuando el zoom esta muy alejado.
  const stepMeters = scale < 35 ? 2 : 1;
  const step = stepMeters * scale;
  ctx.strokeStyle = palette.getPropertyValue('--grid').trim() || '#d9e2ec';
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

  ctx.strokeStyle = '#5b6b7a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, originY);
  ctx.lineTo(width, originY);
  if (dimension === '2D') {
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
  }
  ctx.stroke();

  ctx.fillStyle = '#1f2933';
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'center';

  const minX = Math.ceil((0 - originX) / step);
  const maxX = Math.floor((width - originX) / step);
  for (let i = minX; i <= maxX; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originY >= 0 && originY <= height) {
      const px = originX + i * step;
      ctx.fillText(String(meters), px, Math.min(height - 8, Math.max(16, originY + 18)));
    }
  }
  const minY = Math.ceil((originY - height) / step);
  const maxY = Math.floor(originY / step);
  for (let i = minY; dimension === '2D' && i <= maxY; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originX >= 0 && originX <= width) {
      const py = originY - i * step;
      ctx.fillText(String(meters), Math.min(width - 22, Math.max(22, originX - 17)), py + 4);
    }
  }

  ctx.fillText('x (m)', width - 28, Math.min(height - 12, Math.max(20, originY - 12)));
  if (dimension === '2D') ctx.fillText('y (m)', Math.min(width - 30, Math.max(30, originX + 28)), 18);
}
