import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());
const { beginDrag, commitExperiment, createHistory, endDrag, historyShortcut, travelHistory } = await server.ssrLoadModule('/src/simulation/history.ts');
const { placeElement } = await server.ssrLoadModule('/src/simulation/placement.ts');
const { moveElement } = await server.ssrLoadModule('/src/simulation/moveElement.ts');
const { containsClientPoint } = await server.ssrLoadModule('/src/canvas/canvasResolution.ts');
const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');
const { calculateForces } = await server.ssrLoadModule('/src/physics/coulomb.ts');
const { createConfiguration } = await server.ssrLoadModule('/src/geometry/presets.ts');
const initial = () => ({
  charges: [{ id: 1, x: -1, y: 0, q: 2 }, { id: 2, x: 1, y: 0, q: -1 }],
  points: [], dimension: '2D', edges: [], selectedId: 1, selectedPointId: null,
  nextChargeId: 3, nextPointId: 1, dragError: null,
});
const add = (history, tool, x, y) => commitExperiment(history, state => placeElement(state, tool, { x, y }).state ?? state);

test('all palette elements are created with the expected sign, selection and 1D coordinates', () => {
  let history = createHistory({ ...initial(), dimension: '1D' });
  for (const [index, tool] of [1, -1, 0, 'point'].entries()) {
    history = add(history, tool, index + 2, 4);
  }
  assert.deepEqual(history.present.charges.slice(2).map(c => [c.id, c.q, c.y]), [[3, 1, 0], [4, -1, 0], [5, 0, 0]]);
  assert.deepEqual(history.present.points, [{ id: 1, x: 5, y: 0 }]);
  assert.equal(history.present.selectedId, 5);
  assert.equal(history.present.selectedPointId, 1);
});

test('outside positions and invalid drops never reach a successful commit', () => {
  const rect = { left: 100, top: 80, width: 400, height: 200 };
  for (const [x, y] of [[99, 120], [500, 120], [140, 79], [140, 280]]) assert.equal(containsClientPoint(x, y, rect), false);
  assert.equal(containsClientPoint(100, 80, rect), true);
  const history = createHistory(initial());
  for (const [tool, x] of [[1, -1], ['point', 1], [0, Infinity]]) assert.equal(add(history, tool, x, 0), history);
});

test('added and removed charges can be undone and redone with identical calculated forces', () => {
  const start = createHistory(initial());
  const added = add(start, 1, 0, 2);
  assert.deepEqual(travelHistory(added, 'undo').present, start.present);
  assert.deepEqual(travelHistory(travelHistory(added, 'undo'), 'redo').present, added.present);
  const removed = commitExperiment(added, state => ({ ...state, charges: state.charges.filter(c => c.id !== 1) }));
  const restored = travelHistory(removed, 'undo');
  assert.deepEqual(calculateForces(restored.present.charges, 2), calculateForces(added.present.charges, 2));
  assert.deepEqual(travelHistory(restored, 'redo').present, removed.present);
});

test('a complete drag creates a single entry, while cancellation and no change create none', () => {
  const start = createHistory(initial());
  let history = beginDrag(start);
  for (const x of [-2, -2.5, -3]) {
    history = { ...history, present: { ...history.present, ...moveElement(history.present, { kind: 'charge', id: 1 }, { x, y: 0 }, '2D') } };
  }
  assert.equal(history.past.length, 0);
  assert.deepEqual(endDrag(history, true), start);
  assert.deepEqual(endDrag(beginDrag(start), false), start);
  const complete = endDrag(history, false);
  assert.equal(complete.past.length, 1);
  const undone = travelHistory(complete, 'undo');
  assert.equal(undone.present.charges[0].x, -1);
  assert.equal(travelHistory(undone, 'redo').present.charges[0].x, -3);
});

test('undo restores points, fields, geometry, dimension and identifier counters', () => {
  const square = createConfiguration('square', 2, 2);
  const started = createHistory({ ...initial(), ...square, nextChargeId: 5 });
  const measured = add(started, 'point', 0, 0);
  const point = measured.present.points[0];
  const expected = calculateElectricField(measured.present.charges, point);
  const cleared = commitExperiment(measured, state => ({ ...state, ...createConfiguration('pair', 3, 2), points: [], selectedPointId: null }));
  const undone = travelHistory(cleared, 'undo');
  assert.equal(undone.present.dimension, '2D');
  assert.equal(undone.present.edges.length, 6);
  assert.deepEqual(calculateElectricField(undone.present.charges, undone.present.points[0]), expected);
  assert.equal(add(undone, 0, 3, 0).present.charges.at(-1).id, 5);
  assert.equal(add(undone, 'point', 0, 3).present.points.at(-1).id, 2);
  assert.equal(travelHistory(undone, 'redo').present.dimension, '1D');
});

test('new actions clear the redo branch and the history retains at least fifty actions', () => {
  let history = createHistory(initial());
  for (let i = 0; i < 110; i++) history = add(history, 0, i + 3, 0);
  assert.equal(history.past.length, 100);
  history = travelHistory(history, 'undo');
  assert.equal(history.future.length, 1);
  const branch = add(history, 0, 200, 0);
  assert.equal(branch.future.length, 0);
  assert.equal(new Set(branch.present.charges.map(c => c.id)).size, branch.present.charges.length);
});

test('history keyboard shortcuts preserve native text editing and ignore unrelated modifiers', () => {
  const previous = globalThis.HTMLElement;
  globalThis.HTMLElement = class {
    closest() { return this; }
  };
  try {
    const event = { key: 'z', ctrlKey: true, shiftKey: false, altKey: false, metaKey: false, target: null, isComposing: false };
    assert.equal(historyShortcut(event), 'undo');
    assert.equal(historyShortcut({ ...event, key: 'y' }), 'redo');
    assert.equal(historyShortcut({ ...event, shiftKey: true }), 'redo');
    assert.equal(historyShortcut({ ...event, target: new HTMLElement() }), null);
    assert.equal(historyShortcut({ ...event, target: new HTMLElement(), shiftKey: true }), null);
    assert.equal(historyShortcut({ ...event, altKey: true }), null);
    assert.equal(historyShortcut({ ...event, metaKey: true }), null);
  } finally {
    if (previous) globalThis.HTMLElement = previous;
    else delete globalThis.HTMLElement;
  }
});
