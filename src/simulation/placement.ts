import type { Vector2 } from '../types/vectors';
import { validateConfiguration } from '../validation/charges';
import { validateMeasurements } from '../validation/measurements';
import type { Experiment } from './history';

export type PaletteElement = 1 | -1 | 0 | 'point';

export function placeElement(state: Experiment, element: PaletteElement, position: Vector2) {
  const coordinates = { ...position, y: state.dimension === '1D' ? 0 : position.y };
  const id = element === 'point' ? state.nextPointId : state.nextChargeId;
  // El contador siguiente debe seguir siendo admisible en un archivo v1.
  if (!Number.isSafeInteger(id) || id < 1 || id >= Number.MAX_SAFE_INTEGER - 1) {
    return { error: 'No quedan identificadores seguros para este tipo de elemento.' };
  }
  if (element === 'point') {
    const points = [...state.points, { ...coordinates, id }];
    const error = validateMeasurements(points, state.charges);
    return error ? { error } : { state: { ...state, points, nextPointId: id + 1, selectedPointId: id } };
  }
  const charges = [...state.charges, { ...coordinates, id, q: element }];
  const error = validateConfiguration(charges) ?? validateMeasurements(state.points, charges);
  return error ? { error } : { state: { ...state, charges, nextChargeId: id + 1, selectedId: id } };
}
