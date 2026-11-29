# `src/canvas/pointerDrag.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/pointerDrag.ts)

Contiene las fórmulas de un gesto, independientes de los componentes que reciben Pointer Events.

## Contrato y relaciones

Exporta `PointerDrag`, `beginPointerDrag`, `updatePointerDrag`, `elementDragPosition` y `backgroundDragViewport`. Un `PointerSample` distingue coordenadas CSS de coordenadas lógicas.

**Importaciones y cargas directas** · [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md).

## Instantánea inicial del gesto

[Fuente, líneas 6–30](../../src/canvas/pointerDrag.ts#L6-L30)

```ts
type Target = MovableElement & { position: Vector2 };

type PointerSample = {
  client: Vector2;
  canvas: Vector2;
};

export type PointerDrag = {
  pointerId: number;
  start: PointerSample;
  latest: PointerSample;
  view: Viewport;
  target: Target | undefined;
  offset: Vector2;
  moved: boolean;
};

export function beginPointerDrag(pointerId: number, sample: PointerSample, view: Viewport, target?: Target): PointerDrag {
  const center = target ? toCanvasPoint(target.position, view) : sample.canvas;
  return {
    pointerId, start: sample, latest: sample, view, target,
    offset: { x: sample.canvas.x - center.x, y: sample.canvas.y - center.y },
    moved: false,
  };
}
```

Se guarda el identificador del puntero, muestra inicial y reciente, cámara inicial y destino optativo. Cuando hay un elemento, la línea 24 proyecta su centro; el desplazamiento de la línea 28 recuerda dónde fue agarrado. Sin elemento, la cámara será el destino del arrastre.

## Umbral en CSS y conversiones

[Fuente, líneas 32–53](../../src/canvas/pointerDrag.ts#L32-L53)

```ts
export function updatePointerDrag(drag: PointerDrag, sample: PointerSample) {
  drag.latest = sample;
  if (!drag.moved) {
    drag.moved = Math.hypot(sample.client.x - drag.start.client.x, sample.client.y - drag.start.client.y) >= 5;
  }
  return drag.moved;
}

export function elementDragPosition(drag: PointerDrag) {
  return toWorldPoint({
    x: drag.latest.canvas.x - drag.offset.x,
    y: drag.latest.canvas.y - drag.offset.y,
  }, drag.view);
}

export function backgroundDragViewport(drag: PointerDrag): Viewport {
  return {
    ...drag.view,
    originX: drag.view.originX + drag.latest.canvas.x - drag.start.canvas.x,
    originY: drag.view.originY + drag.latest.canvas.y - drag.start.canvas.y,
  };
}
```

`updatePointerDrag` actualiza por mutación el objeto interno del gesto, que se guarda en un ref y queda fuera del historial. Mide en píxeles CSS y fija `moved` desde 5 píxeles. Después del cruce, volver al inicio no convierte el gesto en clic. `elementDragPosition` resta el desplazamiento inicial y convierte a metros con la cámara de inicio. `backgroundDragViewport` agrega solo el desplazamiento lógico a los orígenes.

## Ejemplo y comprobación

Agarrar q1 a 6 píxeles lógicos a la derecha del centro conserva esa distancia durante el movimiento. Así, la carga no salta al centro del cursor al empezar.

## Lecturas relacionadas

- [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
- [`tests/pointerDrag.test.mjs`](tests-pointerDrag-test-mjs.md)
