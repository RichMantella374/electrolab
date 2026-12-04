import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());
const { MAX_EXPERIMENT_FILE_BYTES, serializeExperiment, parseExperiment, importExperiment } =
  await server.ssrLoadModule('/src/simulation/experimentFile.ts');
const { createHistory, beginDrag, commitExperiment, travelHistory } = await server.ssrLoadModule('/src/simulation/history.ts');
const { placeElement } = await server.ssrLoadModule('/src/simulation/placement.ts');
const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');
const { calculateForces } = await server.ssrLoadModule('/src/physics/coulomb.ts');

function fixture(dimension = '2D') {
  return {
    dimension,
    charges: [
      { id: 2, x: -2, y: 0, q: 1.25 },
      { id: 5, x: 2, y: dimension === '2D' ? 1.5 : 0, q: -3 },
      { id: 9, x: 0, y: 0, q: 0 },
    ],
    points: [
      { id: 2, x: -1, y: 0 },
      { id: 4, x: 1, y: dimension === '2D' ? -1 : 0 },
      { id: 7, x: 3, y: 0 },
    ],
    edges: [{ from: 2, to: 5, kind: 'side' }, { from: 5, to: 9, kind: 'diagonal' }],
    selectedId: 5,
    selectedPointId: 4,
    nextChargeId: 18,
    nextPointId: 20,
    dragError: null,
  };
}

function textOf(experiment) {
  const saved = serializeExperiment(experiment);
  assert.equal(saved.ok, true);
  return saved.text;
}

function read(text) {
  const loaded = parseExperiment(text);
  assert.equal(loaded.ok, true, loaded.error);
  return loaded.experiment;
}

function reject(text, message) {
  const result = parseExperiment(text);
  assert.equal(result.ok, false);
  assert.match(result.error, message);
}

test('1D and 2D round trips keep signs, three points, selections, edges and identifiers', () => {
  for (const dimension of ['1D', '2D']) {
    const original = fixture(dimension);
    const restored = read(textOf(original));
    assert.deepEqual(restored, original);
    const charge = placeElement(restored, 1, { x: 10, y: 1 }).state;
    const point = placeElement(charge, 'point', { x: 11, y: 1 }).state;
    assert.equal(charge.charges.at(-1).id, 18);
    assert.equal(point.points.at(-1).id, 20);
    assert.equal(point.points.at(-1).y, dimension === '1D' ? 0 : 1);
  }
});

test('export contains a versioned payload and excludes transient and calculated results', () => {
  const original = { ...fixture(), dragError: 'Error', forceResult: {}, measurements: [] };
  const json = JSON.parse(textOf(original));
  assert.equal(json.format, 'electrolab-experiment');
  assert.equal(json.version, 1);
  for (const key of ['dragError', 'past', 'future', 'forceResult', 'measurements']) {
    assert.equal(Object.hasOwn(json, key), false);
  }
  assert.equal(read('\uFEFF' + textOf(original)).dragError, null);
});

test('calculated force and fields agree before and after opening', () => {
  const original = fixture();
  const restored = read(textOf(original));
  assert.deepEqual(calculateForces(restored.charges, restored.selectedId), calculateForces(original.charges, original.selectedId));
  assert.deepEqual(restored.points.map(point => calculateElectricField(restored.charges, point)),
    original.points.map(point => calculateElectricField(original.charges, point)));
});

test('opening is atomic, undoable and redoable, while an equivalent file preserves redo', () => {
  const original = fixture();
  const imported = read(textOf(fixture('1D')));
  const history = createHistory(original);
  const opened = importExperiment(history, imported);
  assert.equal(opened.past.length, 1);
  assert.deepEqual(opened.present, imported);

  const undone = travelHistory(opened, 'undo');
  assert.deepEqual(undone.present, original);
  assert.deepEqual(travelHistory(undone, 'redo').present, imported);
  assert.equal(importExperiment(undone, read(textOf(original))), undone);
  assert.equal(importExperiment(opened, read(textOf(imported))), opened);
  const dragging = beginDrag(undone);
  assert.equal(importExperiment(dragging, imported), dragging);
});

test('rejects malformed JSON, incorrect schemas, unsupported versions and nonfinite values', () => {
  const example = JSON.parse(textOf(fixture()));
  reject('{', /JSON/);
  reject('[]', /objeto/);
  reject(JSON.stringify({ ...example, format: 'other' }), /formato/);
  reject(JSON.stringify({ ...example, version: 10 }), /versión/);
  reject(JSON.stringify({ ...example, dimension: '3D' }), /dimensión/);
  reject(JSON.stringify({ ...example, edges: {} }), /listas/);
  reject(JSON.stringify({ ...example, charges: [null] }), /objeto/);
  reject(JSON.stringify({ ...example, charges: [{ ...example.charges[0], q: '1' }] }), /finito/);
  reject(textOf(fixture()).replace('1.25', '1e400'), /finito/);
  reject(JSON.stringify({ ...example, selectedId: '5' }), /entero/);
  assert.equal(read(JSON.stringify({ ...example, selectedId: 123, selectedPointId: 124 })).selectedId, null);
  assert.equal(read(JSON.stringify({ ...example, selectedId: 123, selectedPointId: 124 })).selectedPointId, null);
});

test('rejects duplicate IDs, invalid counters and illegal positions', () => {
  const example = JSON.parse(textOf(fixture()));
  const changeCharge = patch => example.charges.map((charge, i) => i === 1 ? { ...charge, ...patch } : charge);
  const changePoint = patch => example.points.map((point, i) => i === 1 ? { ...point, ...patch } : point);
  reject(JSON.stringify({ ...example, charges: changeCharge({ id: 2 }) }), /repite el identificador/);
  reject(JSON.stringify({ ...example, points: changePoint({ id: 2 }) }), /repite el identificador/);
  reject(JSON.stringify({ ...example, nextChargeId: 9 }), /contador/);
  reject(JSON.stringify({ ...example, nextPointId: Number.MAX_SAFE_INTEGER }), /incremento/);
  reject(JSON.stringify({ ...example, charges: changeCharge({ x: -2, y: 0 }) }), /misma posición/);
  reject(JSON.stringify({ ...example, points: changePoint({ x: -2, y: 0 }) }), /carga fuente/);
  reject(JSON.stringify({ ...example, points: changePoint({ x: -1, y: 0 }) }), /otro punto/);
  reject(JSON.stringify({ ...example, dimension: '1D' }), /cero en 1D/);
  reject(JSON.stringify({ ...example, charges: example.charges.map(charge => ({ ...charge, q: 1e200 })) }), /rango numérico/);
  reject(JSON.stringify({ ...example,
    charges: example.charges.map(charge => charge.id === 9 ? { ...charge, q: 2 } : charge),
    points: changePoint({ x: 1e-200, y: 0 }),
  }), /campo queda fuera del rango/);
});

test('rejects prohibited geometry, excessive file size and excessive entity counts', () => {
  const example = JSON.parse(textOf(fixture()));
  reject(JSON.stringify({ ...example, edges: [{ from: 2, to: 555, kind: 'side' }] }), /inexistente/);
  reject(JSON.stringify({ ...example, edges: [{ from: 2, to: 2, kind: 'side' }] }), /distintas/);
  reject(JSON.stringify({ ...example, edges: [{ from: 2, to: 5, kind: 'unknown' }] }), /lado o una diagonal/);
  reject(JSON.stringify({ ...example, edges: [...example.edges, { from: 5, to: 2, kind: 'side' }] }), /repite una conexión/);
  reject(' '.repeat(MAX_EXPERIMENT_FILE_BYTES + 1), /256 KiB/);
  reject(JSON.stringify({ ...example, ignored: 'ñ'.repeat(MAX_EXPERIMENT_FILE_BYTES / 2) }), /256 KiB/);
  reject(JSON.stringify({ ...example, charges: Array.from({ length: 257 }, () => ({})) }), /como máximo/);
  assert.equal(serializeExperiment({ ...fixture(), points: Array(513).fill(example.points[0]) }).ok, false);
});

test('an exhausted ID counter cannot make the current experiment impossible to reopen', () => {
  const last = Number.MAX_SAFE_INTEGER - 2;
  const available = read(textOf({ ...fixture(), nextChargeId: last, nextPointId: last }));
  let history = createHistory(available);
  for (const [tool, x] of [[0, 20], ['point', 21]]) {
    history = commitExperiment(history, state => placeElement(state, tool, { x, y: 0 }).state ?? state);
  }
  assert.equal(history.present.charges.at(-1).id, last);
  assert.equal(history.present.points.at(-1).id, last);
  assert.deepEqual(read(textOf(history.present)), history.present);
  for (const tool of [0, 'point']) {
    const result = placeElement(history.present, tool, { x: 22, y: 0 });
    assert.match(result.error, /identificadores seguros/);
    assert.equal(commitExperiment(history, state => placeElement(state, tool, { x: 22, y: 0 }).state ?? state), history);
  }
});
