import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());

const { beginPointerDrag, updatePointerDrag, elementDragPosition, backgroundDragViewport } =
  await server.ssrLoadModule('/src/canvas/pointerDrag.ts');
const { DEFAULT_VIEWPORT, toCanvasPoint, zoomViewport } = await server.ssrLoadModule('/src/canvas/viewport.ts');
const { moveElement } = await server.ssrLoadModule('/src/simulation/moveElement.ts');
const { calculateElectricField } = await server.ssrLoadModule('/src/physics/electricField.ts');
const { calculateForces } = await server.ssrLoadModule('/src/physics/coulomb.ts');

const sample = (x, y) => ({ client: { x: x / 2, y: y / 2 }, canvas: { x, y } });
const charge = id => ({ kind: 'charge', id });
const point = id => ({ kind: 'point', id });
const scene = () => ({
  charges: [
    { id: 1, x: -2, y: 0, q: 2 },
    { id: 2, x: 2, y: 0, q: -1 },
    { id: 3, x: 4, y: 0, q: 0 },
  ],
  points: [{ id: 1, x: 0, y: 0 }, { id: 2, x: 1, y: 0 }],
  dragError: null,
});

test('five CSS pixels separate clicking from dragging even with a scaled canvas', () => {
  const drag = beginPointerDrag(1, sample(300, 200), DEFAULT_VIEWPORT);
  assert.equal(updatePointerDrag(drag, sample(309, 200)), false);
  assert.equal(updatePointerDrag(drag, sample(310, 200)), true);
  assert.equal(updatePointerDrag(drag, sample(300, 200)), true);
});

test('element dragging preserves the grab offset at every zoom', () => {
  for (const factor of [0.5, 1, 4]) {
    const view = zoomViewport(DEFAULT_VIEWPORT, 200, 140, factor);
    const position = { x: -2.125, y: 1.75 };
    const center = toCanvasPoint(position, view);
    const start = sample(center.x + 6, center.y - 4);
    const drag = beginPointerDrag(3, start, view, { ...charge(1), position });
    assert.deepEqual(elementDragPosition(drag), position);
    updatePointerDrag(drag, sample(start.canvas.x + 25, start.canvas.y + 50));
    assert.deepEqual(elementDragPosition(drag), { x: position.x + 25 / view.scale, y: position.y - 50 / view.scale });
  }
});

test('background dragging updates only the viewport origin', () => {
  const drag = beginPointerDrag(4, sample(150, 150), DEFAULT_VIEWPORT);
  updatePointerDrag(drag, sample(180, 130));
  assert.deepEqual(backgroundDragViewport(drag), { scale: 50, originX: 480, originY: 260 });
});

test('charges of all signs move freely, changing distances, forces and fields', () => {
  const original = scene();
  const size = calculateForces(original.charges, 1);
  const field = calculateElectricField(original.charges, original.points[0]);
  let current = original;
  for (const id of [1, 2, 3]) {
    current = moveElement(current, charge(id), { x: -id - 0.1275, y: id + 0.185 }, '2D');
    assert.equal(current.dragError, null);
    assert.deepEqual(current.charges[id - 1], { ...original.charges[id - 1], x: -id - 0.1275, y: id + 0.185 });
  }
  const newForces = calculateForces(current.charges, 1);
  assert.notEqual(newForces.magnitude, size.magnitude);
  assert.notEqual(newForces.contributions[0].distance, size.contributions[0].distance);
  assert.notDeepEqual(calculateElectricField(current.charges, current.points[0]), field);
});

test('moving a point updates its measured field, and 1D keeps both types at Y = 0', () => {
  const original = scene();
  const moved = moveElement(original, point(1), { x: -0.325, y: 1.457 }, '2D');
  assert.equal(moved.dragError, null);
  assert.deepEqual(moved.points[0], { id: 1, x: -0.325, y: 1.457 });
  assert.notDeepEqual(calculateElectricField(original.charges, original.points[0]),
    calculateElectricField(moved.charges, moved.points[0]));
  const shifted = moveElement(original, charge(3), { x: -5.625, y: 3 }, '1D');
  assert.deepEqual(shifted.charges[2], { id: 3, q: 0, x: -5.625, y: 0 });
  assert.deepEqual(moveElement(shifted, point(2), { x: -8.52, y: -10 }, '1D').points[1],
    { id: 2, x: -8.52, y: 0 });
});

test('invalid destinations keep the last valid scene and recover on the next valid sample', () => {
  const valid = moveElement(scene(), charge(1), { x: -1, y: 0 }, '2D');
  for (const [element, position] of [
    [charge(1), { x: 2, y: 0 }],
    [charge(1), { x: 0, y: 0 }],
    [point(1), { x: -1, y: 0 }],
    [point(1), { x: 1, y: 0 }],
    [point(1), { x: Infinity, y: 0 }],
    [charge(1), { x: 3, y: NaN }],
    [charge(1), { x: 1e-200, y: 0 }],
  ]) {
    const rejected = moveElement(valid, element, position, '2D');
    assert.ok(rejected.dragError);
    assert.equal(rejected.charges, valid.charges);
    assert.equal(rejected.points, valid.points);
    const recovered = moveElement(rejected, element, { x: 6.2, y: 0.42 }, '2D');
    assert.equal(recovered.dragError, null);
  }
});
