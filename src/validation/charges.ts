import { calculateForces } from '../physics/coulomb';
import { MAX_SCALE } from '../canvas/viewport';
import type { Charge } from '../types/Charge';

export function finiteNumber(value: string) {
  const decimal = value.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(decimal)) return null;
  const parsed = Number(decimal);
  return Number.isFinite(parsed) ? parsed : null;
}

export function hasPosition(charges: readonly Charge[], x: number, y: number, exceptId?: number) {
  return charges.some(charge => charge.id !== exceptId && charge.x === x && charge.y === y);
}

export function validateConfiguration(charges: Charge[]) {
  for (const charge of charges) {
    if (![charge.q, charge.x * MAX_SCALE, charge.y * MAX_SCALE].every(Number.isFinite)) {
      return 'Los valores están fuera del rango numérico del simulador.';
    }
    if (hasPosition(charges, charge.x, charge.y, charge.id)) {
      return 'Dos cargas no pueden ocupar la misma posición.';
    }
  }

  // El motor usa números de doble precisión. Rechazamos configuraciones que
  // desbordan su rango antes de guardarlas o dibujarlas.
  for (const charge of charges) {
    try {
      const { contributions, magnitude } = calculateForces(charges, charge.id);
      if (Number.isFinite(magnitude) && contributions.every(({ distance, force }) =>
        Number.isFinite(distance) && Number.isFinite(force.x) && Number.isFinite(force.y)
      )) continue;
    } catch {
      return 'La separación entre las cargas es demasiado pequeña para el cálculo.';
    }
    return 'Los valores están fuera del rango numérico del simulador.';
  }
  return null;
}
