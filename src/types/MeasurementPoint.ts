import type { ElectricFieldResult } from '../physics/electricField';
import type { Vector2 } from './vectors';

export type MeasurementPoint = Vector2 & { id: number };
export type FieldMeasurement = { point: MeasurementPoint; result: ElectricFieldResult };
export type FieldLayers = { individual: boolean; total: boolean; labels: boolean };
