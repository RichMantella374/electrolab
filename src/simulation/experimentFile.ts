import type { GeometryEdge } from '../geometry/presets';
import { validateConfiguration } from '../validation/charges';
import { validateMeasurements } from '../validation/measurements';
import { commitExperiment } from './history';
import type { Experiment, History } from './history';

const FORMAT = 'electrolab-experiment';
const VERSION = 1;
const MAX_CHARGES = 256;
const MAX_POINTS = 512;
const MAX_EDGES = 2048;
export const MAX_EXPERIMENT_FILE_BYTES = 256 * 1024;
export const EXPERIMENT_FILENAME = 'electrolab-experimento.json';

const fileSizeError = 'El archivo supera el límite de 256 KiB.';

function fileData(experiment: Experiment) {
  return {
    format: FORMAT,
    version: VERSION,
    dimension: experiment.dimension,
    charges: experiment.charges.map(({ id, x, y, q }) => ({ id, x, y, q })),
    points: experiment.points.map(({ id, x, y }) => ({ id, x, y })),
    edges: experiment.edges.map(({ from, to, kind }) => ({ from, to, kind })),
    selectedId: experiment.selectedId,
    selectedPointId: experiment.selectedPointId,
    nextChargeId: experiment.nextChargeId,
    nextPointId: experiment.nextPointId,
  };
}

function countError(charges: number, points: number, edges: number) {
  return charges > MAX_CHARGES || points > MAX_POINTS || edges > MAX_EDGES
    ? `El formato admite como máximo ${MAX_CHARGES} cargas, ${MAX_POINTS} puntos y ${MAX_EDGES} conexiones.`
    : null;
}

function exceedsFileSize(text: string) {
  return text.length > MAX_EXPERIMENT_FILE_BYTES ||
    new TextEncoder().encode(text).byteLength > MAX_EXPERIMENT_FILE_BYTES;
}

export function serializeExperiment(experiment: Experiment) {
  const error = countError(experiment.charges.length, experiment.points.length, experiment.edges.length);
  if (error) return { ok: false as const, error };

  const text = JSON.stringify(fileData(experiment), null, 2);
  if (exceedsFileSize(text)) return { ok: false as const, error: fileSizeError };
  return { ok: true as const, text };
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${label} debe ser un objeto.`);
  }
  return value as Record<string, unknown>;
}

function positiveId(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${label} debe ser un entero positivo seguro.`);
  }
  return value;
}

function finite(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label} debe ser un número finito.`);
  }
  return value;
}

function position(value: Record<string, unknown>, label: string, ids: Set<number>, is1D: boolean) {
  const id = positiveId(value.id, `${label}.id`);
  if (ids.has(id)) throw new Error(`${label} repite el identificador ${id}.`);
  ids.add(id);
  const x = finite(value.x, `${label}.x`);
  const y = finite(value.y, `${label}.y`);
  if (is1D && y !== 0) throw new Error(`${label}.y debe ser cero en 1D.`);
  return { id, x, y };
}

function selectedId(value: unknown, ids: Set<number>, label: string) {
  if (value === null || value === undefined) return null;
  const id = positiveId(value, label);
  return ids.has(id) ? id : null;
}

function nextId(value: unknown, ids: Set<number>, label: string) {
  const id = positiveId(value, label);
  if (id <= Math.max(0, ...ids) || id >= Number.MAX_SAFE_INTEGER) {
    throw new Error(`${label} debe superar los identificadores existentes y admitir un incremento seguro.`);
  }
  return id;
}

function readExperiment(value: unknown): Experiment {
  const file = asRecord(value, 'El archivo');
  if (file.format !== FORMAT) throw new Error('El archivo no tiene el formato de ElectroLab.');
  if (file.version !== VERSION) throw new Error('La versión del archivo de ElectroLab no es compatible.');
  const { dimension } = file;
  if (dimension !== '1D' && dimension !== '2D') throw new Error('La dimensión debe ser 1D o 2D.');
  const { charges, points, edges } = file;
  if (!Array.isArray(charges) || !Array.isArray(points) || !Array.isArray(edges)) {
    throw new Error('El archivo debe incluir listas de cargas, puntos y conexiones.');
  }
  const limit = countError(charges.length, points.length, edges.length);
  if (limit) throw new Error(limit);

  const chargeIds = new Set<number>();
  const pointIds = new Set<number>();
  const is1D = dimension === '1D';
  const importedCharges = charges.map((item: unknown, index) => {
    const label = `Carga ${index + 1}`;
    const charge = asRecord(item, label);
    return { ...position(charge, label, chargeIds, is1D), q: finite(charge.q, `${label}.q`) };
  });
  const importedPoints = points.map((item: unknown, index) => {
    const label = `Punto ${index + 1}`;
    return position(asRecord(item, label), label, pointIds, is1D);
  });
  const edgePairs = new Set<string>();
  const importedEdges = edges.map((item: unknown, index): GeometryEdge => {
    const label = `Conexión ${index + 1}`;
    const edge = asRecord(item, label);
    const from = positiveId(edge.from, `${label}.from`);
    const to = positiveId(edge.to, `${label}.to`);
    const { kind } = edge;
    if (kind !== 'side' && kind !== 'diagonal') throw new Error(`${label} debe ser un lado o una diagonal.`);
    if (!chargeIds.has(from) || !chargeIds.has(to)) throw new Error(`${label} hace referencia a una carga inexistente.`);
    if (from === to) throw new Error(`${label} debe unir dos cargas distintas.`);
    const pair = `${Math.min(from, to)}:${Math.max(from, to)}`;
    if (edgePairs.has(pair)) throw new Error(`${label} repite una conexión entre las mismas cargas.`);
    edgePairs.add(pair);
    return { from, to, kind };
  });

  const experiment: Experiment = {
    dimension, charges: importedCharges, points: importedPoints, edges: importedEdges, dragError: null,
    selectedId: selectedId(file.selectedId, chargeIds, 'La selección de carga'),
    selectedPointId: selectedId(file.selectedPointId, pointIds, 'La selección de punto'),
    nextChargeId: nextId(file.nextChargeId, chargeIds, 'El contador de cargas'),
    nextPointId: nextId(file.nextPointId, pointIds, 'El contador de puntos'),
  };
  const error = validateConfiguration(experiment.charges) ?? validateMeasurements(experiment.points, experiment.charges);
  if (error) throw new Error(error);
  return experiment;
}

export function parseExperiment(text: string) {
  if (exceedsFileSize(text)) return { ok: false as const, error: fileSizeError };

  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return { ok: false as const, error: 'El archivo no contiene JSON válido.' };
  }

  try {
    return { ok: true as const, experiment: readExperiment(value) };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : 'El experimento no es válido.' };
  }
}

export function importExperiment(history: History, experiment: Experiment): History {
  return commitExperiment(history, current =>
    JSON.stringify(fileData(current)) === JSON.stringify(fileData(experiment)) ? current : experiment,
  );
}
