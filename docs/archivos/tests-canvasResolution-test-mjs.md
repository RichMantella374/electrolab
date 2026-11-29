# `tests/canvasResolution.test.mjs`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tests/canvasResolution.test.mjs)

Comprueba matemáticas HiDPI y colocación de etiquetas mediante un contexto de dibujo simulado.

## Contrato y relaciones

Archivo de pruebas ESM sin exports. Usa `node:test`, afirmaciones estrictas y Vite en modo middleware para importar TypeScript. `after` cierra la instancia. No abre un navegador.

**Importaciones y cargas directas** · `node:test`, `node:assert/strict`, `vite`, [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md), [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md).

## Búfer y transformación

[Fuente, líneas 5–20](../../tests/canvasResolution.test.mjs#L5-L20)

```js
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
```

El primer caso verifica densidades 1 y 2 y el tope del búfer. El segundo entrega dos rectángulos CSS de tamaños distintos y comprueba que el punto proporcional es idéntico en unidades lógicas. Un fallo localiza un cambio de escala o redondeo.

## Contexto falso y colocación

[Fuente, líneas 22–44](../../tests/canvasResolution.test.mjs#L22-L44)

```js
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
```

El objeto `ctx` implementa solo las operaciones usadas por el colector. `measureText` es determinista y `roundRect` captura las cajas. Se reserva un marcador, se ofrece un candidato sobre una flecha y se propone un punto cerca del borde. Las afirmaciones comprueban los tres resultados geométricos.

## Ejemplo y comprobación

Los primeros candidatos de P1 y fuerza se descartan, por lo que se dibujan en las posiciones alternativas. El caso verifica cajas y coordenadas, no legibilidad de una tipografía en hardware real.

## Lecturas relacionadas

- [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
