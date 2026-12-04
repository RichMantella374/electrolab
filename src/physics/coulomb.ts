
import type { Charge } from '../types/Charge';
import { add, magnitude } from '../types/vectors';
import type { Vector2 } from '../types/vectors';
import { isNormal, radialComponent } from './radialComponent';

const K = 8.99e9;

export type ForceContribution = {
  sourceId: number;
  distance: number;
  force: Vector2;
};

// Fuerza ejercida por source sobre target
export function forceOnCharge(
  target: Charge,
  source: Charge
): ForceContribution {
  if (target.id === source.id) {
    throw new Error('Una carga no ejerce fuerza sobre si misma');
  }

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const r = Math.hypot(dx, dy);

  if (r === 0) {
    throw new Error('Dos cargas no pueden ocupar la misma posicion');
  }

  if (target.q === 0 || source.q === 0) {
    return { sourceId: source.id, distance: r, force: { x: 0, y: 0 } };
  }

  // Convertir microcoulombs a coulombs
  const q1 = target.q * 1e-6;
  const q2 = source.q * 1e-6;

  const product = K * q1 * q2;
  const cubed = r ** 3;
  const factor = product / cubed;
  const ordinary = isNormal(q1) && isNormal(q2) && isNormal(product) && isNormal(cubed) && isNormal(factor);

  return {
    sourceId: source.id,
    distance: r,
    force: {
      x: ordinary ? factor * dx : radialComponent(K * 1e-12, r, dx, target.q, source.q),
      y: ordinary ? factor * dy : radialComponent(K * 1e-12, r, dy, target.q, source.q),
    },
  };
}

// Calcular todas las fuerzas sobre una carga
export function calculateForces(
  charges: Charge[],
  targetId: number
) {
  const target = charges.find(c => c.id === targetId);

  if (!target) {
    throw new Error('No se encontro la carga seleccionada');
  }

  const contributions = charges
    .filter(c => c.id !== targetId)
    .map(source => forceOnCharge(target, source));

  const total = contributions.reduce(
    (sum, item) => add(sum, item.force),
    { x: 0, y: 0 } as Vector2
  );

  return {
    contributions,
    total,
    magnitude: magnitude(total),
  };
}
