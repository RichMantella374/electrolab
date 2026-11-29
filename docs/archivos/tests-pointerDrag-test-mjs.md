# `tests/pointerDrag.test.mjs`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tests/pointerDrag.test.mjs)

Comprueba movimiento físico, umbral, cámara y conservación de la última escena válida.

## Contrato y relaciones

Sin exports. Usa Vite en middleware para importar módulos TS. Los datos simulados exponen cargas de los tres signos y puntos. `sample` diferencia coordenadas de cliente y lógicas.

**Importaciones y cargas directas** · `node:test`, `node:assert/strict`, `vite`, [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md), [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md), [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md).

## Gestos y zoom

[Fuente, líneas 15–52](../../tests/pointerDrag.test.mjs#L15-L52)

```js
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
```

Los casos verifican umbral de cinco píxeles CSS aunque el Canvas se escale, conservación del desplazamiento de agarre en tres niveles de zoom y paneo que altera orígenes conservando escala.

## Movimiento válido y repercusión numérica

[Fuente, líneas 54–81](../../tests/pointerDrag.test.mjs#L54-L81)

```js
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
```

Se mueven cargas de tres signos y se comparan distancias, fuerzas y campos antes y después. Otro caso mueve un punto y verifica que ambos tipos se restringen a Y = 0 en 1D.

## Colisiones y recuperación

[Fuente, líneas 83–101](../../tests/pointerDrag.test.mjs#L83-L101)

```js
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
```

El bucle cubre posiciones de carga y punto ya ocupadas, infinito, NaN y un campo fuera de rango. El estado conserva referencias de colecciones válidas y un nuevo destino correcto limpia su error.

## Ejemplo y comprobación

Mover un punto a una carga deja el mismo `points` y añade aviso. La muestra válida siguiente mueve el objetivo y retira el aviso.

## Lecturas relacionadas

- [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md)
- [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md)
