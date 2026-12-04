import type { Charge } from '../types/Charge';
import { add, magnitude } from '../types/vectors';
import type { Vector2 } from '../types/vectors';
import { isNormal, radialComponent } from './radialComponent';

const K = 8.99e9;

export type FieldContribution = { sourceId: number; field: Vector2; magnitude: number; direction: number | null };

export type ElectricFieldResult =
  | { ok: true; contributions: FieldContribution[]; total: Vector2; magnitude: number; direction: number | null }
  | { ok: false; reason: 'source' | 'range' };

function direction(field: Vector2, size: number) {
  return size === 0 ? null : Math.atan2(field.y, field.x) * 180 / Math.PI;
}

export function calculateElectricField(charges: readonly Charge[], point: Vector2): ElectricFieldResult {
  if (charges.some(source => source.x === point.x && source.y === point.y)) {
    return { ok: false, reason: 'source' };
  }
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return { ok: false, reason: 'range' };

  const contributions: FieldContribution[] = [];
  let total = { x: 0, y: 0 };

  for (const source of charges) {
    const dx = point.x - source.x;
    const dy = point.y - source.y;
    const distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance)) return { ok: false, reason: 'range' };

    // Campo radial en N/C, multiplicado por el vector unitario fuente → punto.
    const coulombs = source.q * 1e-6;
    const strength = (coulombs * K / distance) / distance;
    const ordinary = isNormal(coulombs) && isNormal(strength);
    function component(delta: number) {
      if (delta === 0 || source.q === 0) return 0;
      const unit = delta / distance;
      const value = ordinary && isNormal(unit)
        ? strength * unit
        : radialComponent(K * 1e-6, distance, delta, source.q);
      return value === 0 ? 0 : value;
    }
    const field = { x: component(dx), y: component(dy) };
    const size = magnitude(field);
    if (!Number.isFinite(size)) {
      return { ok: false, reason: 'range' };
    }
    contributions.push({ sourceId: source.id, field, magnitude: size, direction: direction(field, size) });
    total = add(total, field);
  }

  const size = magnitude(total);
  if (!Number.isFinite(size)) return { ok: false, reason: 'range' };
  return {
    ok: true,
    contributions,
    total,
    magnitude: size,
    direction: direction(total, size),
  };
}
