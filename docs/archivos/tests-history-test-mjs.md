# `tests/history.test.mjs`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tests/history.test.mjs)

Ejercita instantáneas, colocaciones, arrastre transaccional y atajos.

## Contrato y relaciones

Sin exports. Usa Node y Vite middleware, con caso base que incluye cargas, metadatos y contadores. `add` registra solo resultados válidos de `placeElement`.

**Importaciones y cargas directas** · `node:test`, `node:assert/strict`, `vite`, [`src/simulation/history.ts`](src-simulation-history-ts.md), [`src/simulation/placement.ts`](src-simulation-placement-ts.md), [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md), [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md), [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md).

## Altas y límites

[Fuente, líneas 14–38](../../tests/history.test.mjs#L14-L38)

```js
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
```

Las cuatro herramientas se ejecutan en 1D y se comprueban sus signos, contadores y selección. La prueba de bordes usa un rectángulo artificial y verifica que posiciones inválidas retienen el historial original.

## Deshacer y arrastre

[Fuente, líneas 40–65](../../tests/history.test.mjs#L40-L65)

```js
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
```

Se agrega y borra una carga, se viaja por el historial y se comparan fuerzas recalculadas. El arrastre aplica tres muestras y se comprueba que `past` sigue vacío hasta cerrar. Cancelar y no mover conservan el estado original.

## Restauración, rama y atajos

[Fuente, líneas 67–112](../../tests/history.test.mjs#L67-L112)

```js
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
```

Una configuración de cuadrado con punto se reemplaza por un par, y Deshacer recupera campo, aristas, dimensión y contadores. Se simulan más de cien acciones para comprobar límite y rama de rehacer. Un `HTMLElement` simulado permite ejercer la exclusión de campos editables; `finally` restaura el global.

## Ejemplo y comprobación

Si después de Deshacer se crea otra carga, el nuevo presente conserva IDs únicos y `future` queda vacío. La prueba es de lógica de estado; el gesto real depende de eventos de la interfaz.

## Lecturas relacionadas

- [`src/simulation/history.ts`](src-simulation-history-ts.md)
- [`src/simulation/placement.ts`](src-simulation-placement-ts.md)
- [`src/App.tsx`](src-App-tsx.md)
