import type { calculateForces } from '../physics/coulomb';
import type { Vector2 } from '../types/vectors';
import { magnitude } from '../types/vectors';
import { CHARGE_HIT_RADIUS } from './drawCharges';
import type { PlanePalette } from './planePalette';

const MAX_LENGTH = 124;

export function forceVectorLayout(result: ReturnType<typeof calculateForces>) {
  const forces = [
    { label: 'F neta', force: result.total, net: true },
    ...result.contributions.map(({ sourceId, force }) => ({ label: `F · q${sourceId}`, force, net: false })),
  ].flatMap(({ label, force, net }) => {
    const size = magnitude(force);
    return size > 0 ? [{ label, net, size, x: force.x / size, y: -force.y / size }] : [];
  });
  const maximum = forces.reduce((largest, { size }) => Math.max(largest, size), 0);

  return forces.map((force, index) => {
    const parallel = forces.slice(0, index).filter(other => force.x * other.x + force.y * other.y > 0.98).length;
    const lane = parallel === 0 ? 0 : Math.min(16, Math.ceil(parallel / 2) * 6) * (parallel % 2 ? 1 : -1);
    return { ...force, lane, length: force.size / maximum * MAX_LENGTH };
  });
}

export function drawForceVectors(
  ctx: CanvasRenderingContext2D,
  origin: Vector2,
  result: ReturnType<typeof calculateForces>,
  palette: PlanePalette,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  const vectors = forceVectorLayout(result);

  // Las flechas salen del contorno para que el marcador no oculte su tramo visible.
  for (const { x, y, lane, length, net, label } of vectors.reverse()) {
    if (length < 1) continue;
    const exit = Math.sqrt(CHARGE_HIT_RADIUS ** 2 - lane ** 2);
    const start = { x: origin.x + x * exit - y * lane, y: origin.y + y * exit + x * lane };
    const end = { x: start.x + x * length, y: start.y + y * length };
    const head = Math.min(net ? 10 : 7, length * 0.55);
    const width = head * 0.5;
    const color = net ? palette.net : palette.force;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.moveTo(end.x - x * head - y * width, end.y - y * head + x * width);
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(end.x - x * head + y * width, end.y - y * head - x * width);
    ctx.lineWidth = net ? 6 : 4;
    ctx.strokeStyle = palette.chip;
    ctx.stroke();
    ctx.lineWidth = net ? 3 : 1.75;
    ctx.strokeStyle = color;
    ctx.stroke();

    if (length < 20) continue;
    const side = net || lane < 0 ? -1 : 1;
    const tx = end.x - x * 9 - y * side * 10;
    const ty = end.y - y * 9 + x * side * 10;
    ctx.font = net ? 'bold 15px Arial' : 'bold 12px Arial';
    ctx.textAlign = x < -0.25 ? 'left' : x > 0.25 ? 'right' : 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = palette.chip;
    ctx.strokeText(label, tx, ty);
    ctx.fillStyle = color;
    ctx.fillText(label, tx, ty);
  }

  ctx.restore();
}
