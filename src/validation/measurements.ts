import { calculateElectricField } from '../physics/electricField';
import { MAX_SCALE } from '../canvas/viewport';
import type { Charge } from '../types/Charge';
import type { MeasurementPoint } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';

export function validateMeasurement(point: Vector2, charges: readonly Charge[]) {
  if (!Number.isFinite(point.x * MAX_SCALE) || !Number.isFinite(point.y * MAX_SCALE)) {
    return 'Introduce coordenadas dentro del rango numérico del simulador.';
  }
  if (charges.some(charge => charge.x === point.x && charge.y === point.y)) {
    return 'El punto coincide con una carga fuente.';
  }
  return calculateElectricField(charges, point).ok ? null : 'El campo queda fuera del rango numérico.';
}

export function validateMeasurements(points: readonly MeasurementPoint[], charges: readonly Charge[]) {
  const positions = new Set<string>();
  for (const point of points) {
    const error = validateMeasurement(point, charges);
    const key = `${point.x}:${point.y}`;
    if (positions.has(key)) return `P${point.id} coincide con otro punto de medición.`;
    positions.add(key);
    if (error) return `P${point.id}: ${error}`;
  }
  return null;
}
