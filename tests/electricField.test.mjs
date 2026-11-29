import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
});
after(() => server.close());

const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');
const { forceOnCharge } = await server.ssrLoadModule('/src/physics/coulomb.ts');
const { DEFAULT_VIEWPORT, toCanvasPoint, toWorldPoint, zoomViewport } = await server.ssrLoadModule('/src/canvas/viewport.ts');
const { validateMeasurements } = await server.ssrLoadModule('/src/validation/measurements.ts');

const positive = { id: 1, x: 0, y: 0, q: 2 };
const observation = { x: 2, y: 0 };

function measure(charges, point) {
  const result = calculateElectricField(charges, point);
  assert.ok(result.ok);
  return result;
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 1e-12 * Math.max(1, Math.abs(expected)), `${actual} != ${expected}`);
}

test('positive charge points outward with the expected magnitude and units', () => {
  const field = measure([positive], observation);
  close(field.total.x, 4495);
  assert.equal(field.total.y, 0);
  close(field.magnitude, 4495);
  assert.equal(field.direction, 0);
});

test('negative charge points toward the source', () => {
  const field = measure([{ ...positive, q: -2 }], observation);
  close(field.total.x, -4495);
  assert.equal(field.direction, 180);
});

test('two sources add vectorially and preserve each contribution', () => {
  const field = measure([positive, { id: 2, q: 2, x: 2, y: -2 }], observation);
  assert.deepEqual(field.contributions.map(item => item.sourceId), [1, 2]);
  close(field.total.x, 4495);
  close(field.total.y, 4495);
  close(field.magnitude, 4495 * Math.SQRT2);
  close(field.direction, 45);
  assert.deepEqual(field.contributions.map(item => item.direction), [0, 90]);
});

test('neutral sources contribute zero, and cancellation has no direction', () => {
  const neutral = measure([{ ...positive, q: 0 }], observation);
  assert.deepEqual(neutral.contributions[0].field, { x: 0, y: 0 });
  const cancelled = measure([positive, { ...positive, id: 2, x: 4 }], observation);
  assert.equal(cancelled.magnitude, 0);
  assert.equal(cancelled.direction, null);
  assert.equal(measure([], observation).direction, null);
});

test('a point at any source is rejected', () => {
  const neutral = { ...positive, q: 0 };
  for (const source of [positive, neutral]) {
    assert.deepEqual(calculateElectricField([source], source), { ok: false, reason: 'source' });
    assert.match(validateMeasurements([{ id: 1, x: 0, y: 0 }], [source]), /P1/);
  }
});

test('Coulomb force on a test charge equals qE', () => {
  const sources = [positive, { id: 2, x: -1, y: 3, q: -3 }];
  for (const q of [3.5, -1.25]) {
    const target = { id: 3, x: 1.5, y: 2, q };
    const { total } = measure(sources, target);
    const contributions = sources.map(source => forceOnCharge(target, source).force);
    close(contributions.reduce((sum, force) => sum + force.x, 0), q * 1e-6 * total.x);
    close(contributions.reduce((sum, force) => sum + force.y, 0), q * 1e-6 * total.y);
  }
});

test('zoom changes screen positions while three measurement results stay invariant', () => {
  const points = [observation, { x: -2, y: 3 }, { x: 0, y: -2 }];
  const view = zoomViewport(DEFAULT_VIEWPORT, 450, 280, 2);
  for (const point of points) {
    const pixel = toCanvasPoint(point, view);
    assert.notDeepEqual(pixel, toCanvasPoint(point, DEFAULT_VIEWPORT));
    const samePoint = toWorldPoint(pixel, view);
    assert.deepEqual(samePoint, point);
    assert.deepEqual(measure([positive], samePoint), measure([positive], point));
  }
});

test('out-of-range fields and collisions created by projecting points to 1D are detected', () => {
  assert.deepEqual(calculateElectricField([positive], { x: 1e-200, y: 0 }), { ok: false, reason: 'range' });
  const projected = [{ id: 1, x: 2, y: 0 }, { id: 2, x: 2, y: 0 }];
  assert.match(validateMeasurements(projected, [positive]), /P2/);
});
