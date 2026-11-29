import type { Dimension } from '../geometry/presets';
import type { Charge } from '../types/Charge';
import type { MeasurementPoint } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';
import { validateConfiguration } from '../validation/charges';
import { validateMeasurements } from '../validation/measurements';

export type MovableElement = { kind: 'charge' | 'point'; id: number };

export type Scene = {
  charges: Charge[];
  points: MeasurementPoint[];
  dragError: string | null;
};

export function moveElement(scene: Scene, element: MovableElement, position: Vector2, dimension: Dimension): Scene {
  const collection = element.kind === 'charge' ? scene.charges : scene.points;
  const current = collection.find(item => item.id === element.id);
  if (!current) return scene;

  const { x } = position;
  const y = dimension === '1D' ? 0 : position.y;
  if (current.x === x && current.y === y) return scene.dragError ? { ...scene, dragError: null } : scene;

  const charges = element.kind === 'charge'
    ? scene.charges.map(charge => charge.id === element.id ? { ...charge, x, y } : charge)
    : scene.charges;
  const points = element.kind === 'point'
    ? scene.points.map(point => point.id === element.id ? { ...point, x, y } : point)
    : scene.points;
  const error = (element.kind === 'charge' ? validateConfiguration(charges) : null) ??
    validateMeasurements(points, charges);

  if (error) return error === scene.dragError ? scene : { ...scene, dragError: error };
  return { charges, points, dragError: null };
}
