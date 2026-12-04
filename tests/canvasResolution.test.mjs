import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => server.close());
const { canvasResolution, clientToPlane } = await server.ssrLoadModule('/src/canvas/canvasResolution.ts');
const { createCanvasLabels } = await server.ssrLoadModule('/src/canvas/canvasLabels.ts');
const { planePalettes } = await server.ssrLoadModule('/src/canvas/planePalette.ts');

test('canvas buffer follows CSS size and density with bounded allocations', () => {
  assert.deepEqual(canvasResolution(450, 280, 1), { width: 450, height: 280 });
  assert.deepEqual(canvasResolution(450, 280, 2), { width: 900, height: 560 });
  assert.deepEqual(canvasResolution(1800, 1120, 4), { width: 2400, height: 1493 });
});

test('pointer conversion ignores buffer pixel density', () => {
  assert.deepEqual(clientToPlane(110, 80, { left: 10, top: 30, width: 400, height: 200 }), { x: 225, y: 140 });
  assert.deepEqual(clientToPlane(210, 130, { left: 10, top: 30, width: 800, height: 400 }), { x: 225, y: 140 });
});

test('canvas labels clamp to logical bounds and avoid reserved markers and arrow shafts', () => {
  const boxes = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, fill() {}, stroke() {}, fillText() {},
    measureText: text => ({ width: text.length * 8 }),
    roundRect: (...args) => boxes.push(args),
  };
  const labels = createCanvasLabels(ctx, planePalettes.modern, 1);
  labels.reserve({ x: 100, y: 100 }, 20);
  labels.add({ text: 'P1', priority: 6, positions: [{ x: 100, y: 100 }, { x: 100, y: 60 }] });
  labels.add({
    text: 'F neta', priority: 5,
    vector: { origin: { x: 90, y: 150 }, direction: { x: 1, y: 0 } },
    positions: [{ x: 140, y: 150 }, { x: 140, y: 175 }],
  });
  labels.add({ text: 'P2', priority: 4, positions: [{ x: 897, y: 3 }] });
  labels.paint();
  assert.equal(boxes.length, 3);
  assert.ok(boxes[0][1] + boxes[0][3] < 80);
  assert.ok(boxes[1][1] > 150);
  assert.equal(boxes[2][0] + boxes[2][2], 896);
  assert.equal(boxes[2][1], 4);
});

test('selected identifiers take priority, shorten to fit and leave nearby shafts clear', () => {
  const text = [];
  const boxes = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, fill() {}, stroke() {},
    fillText: (...args) => text.push(args),
    measureText: value => ({ width: value.length * 8 }),
    roundRect: (...args) => boxes.push(args),
  };
  const labels = createCanvasLabels(ctx, planePalettes.phet, 1);
  // A marker near the right edge blocks the wide chip but leaves room for q1.
  labels.reserve({ x: 820, y: 100 }, 18);
  labels.reserveShaft({ x: 620, y: 142 }, { x: 860, y: 142 }, { x: 1, y: 0 });
  labels.add({ text: 'secundaria', priority: 2, positions: [{ x: 880, y: 100 }, { x: 760, y: 142 }] });
  labels.add({ text: 'q1 · +1.002 × 10⁸ µC', shortText: 'q1', priority: 10, positions: [{ x: 880, y: 100 }] });
  labels.add({ text: 'F neta', priority: 9, positions: [{ x: 760, y: 142 }, { x: 760, y: 176 }] });
  labels.paint();
  assert.deepEqual(text.map(([value]) => value), ['q1', 'F neta']);
  assert.ok(boxes.every(([x, y, width, height]) => x >= 4 && y >= 4 && x + width <= 896 && y + height <= 556));
  assert.equal(text[1][2], 176);
});
