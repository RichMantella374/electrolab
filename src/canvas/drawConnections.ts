import { formatLength } from '../geometry/segments';
import type { Vector2 } from '../types/vectors';

type Connection = {
  start: Vector2;
  end: Vector2;
  distance: number;
  kind: 'side' | 'diagonal' | 'selection';
};

export function drawConnections(ctx: CanvasRenderingContext2D, connections: readonly Connection[]) {
  ctx.save();
  ctx.lineWidth = 1.25;

  for (const { start, end, kind } of connections) {
    ctx.strokeStyle = kind === 'side' ? '#415269' : '#667b93';
    ctx.setLineDash(kind === 'side' ? [] : kind === 'diagonal' ? [3, 4] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawDistanceLabels(
  ctx: CanvasRenderingContext2D,
  connections: readonly Connection[],
) {
  ctx.save();
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const height = 24;
  const placed: { x: number; y: number; width: number }[] = [];

  for (const { start, end, distance } of connections) {
    const text = `${formatLength(distance)} m`;
    const width = Math.ceil(ctx.measureText(text).width) + 16;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    if (length === 0 || midX < 0 || midX > ctx.canvas.width || midY < 0 || midY > ctx.canvas.height) continue;
    const candidates = [15, -15, 40, -40].map(offset => ({
      x: Math.max(3, Math.min(ctx.canvas.width - width - 3, midX - dy / length * offset - width / 2)),
      y: Math.max(3, Math.min(ctx.canvas.height - height - 3, midY + dx / length * offset - height / 2)),
      width,
    }));
    const bounds = candidates.find(candidate => !placed.some(other =>
      candidate.x < other.x + other.width + 3 && candidate.x + width + 3 > other.x &&
      candidate.y < other.y + height + 3 && candidate.y + height + 3 > other.y
    )) ?? candidates[0];

    placed.push(bounds);
    ctx.beginPath();
    ctx.roundRect(bounds.x, bounds.y, width, height, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#a5b5c6';
    ctx.stroke();
    ctx.fillStyle = '#1f2933';
    ctx.fillText(text, bounds.x + width / 2, bounds.y + height / 2);
  }

  ctx.restore();
}
