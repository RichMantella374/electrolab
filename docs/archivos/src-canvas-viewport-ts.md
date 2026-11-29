# `src/canvas/viewport.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/viewport.ts)

Materializa la cámara 2D en unidades lógicas del plano y deja las posiciones del experimento en metros.

## Contrato y relaciones

Exporta `Viewport`, `Point2`, la cámara inicial, los límites 25–200, las dos conversiones y `zoomViewport(view, anchorX, anchorY, factor)`. La escala se mide en píxeles lógicos por metro.

## Cámara y par de transformaciones

[Fuente, líneas 2–31](../../src/canvas/viewport.ts#L2-L31)

```ts
export type Viewport = {
  scale: number;   // pixeles por metro
  originX: number; // coordenada en pixeles del eje y
  originY: number; // coordenada en pixeles del eje x
};

export type Point2 = { x: number; y: number };

export const DEFAULT_VIEWPORT: Viewport = {
  scale: 50,
  originX: 450,
  originY: 280,
};

export const MIN_SCALE = 25;
export const MAX_SCALE = 200;

export function toCanvasPoint(point: Point2, view: Viewport): Point2 {
  return {
    x: view.originX + point.x * view.scale,
    y: view.originY - point.y * view.scale,
  };
}

export function toWorldPoint(point: Point2, view: Viewport): Point2 {
  return {
    x: (point.x - view.originX) / view.scale,
    y: (view.originY - point.y) / view.scale,
  };
}
```

En la cámara inicial, el origen se proyecta a (450, 280) y un metro equivale a 50 unidades lógicas. La proyección suma X a la derecha y resta Y porque el Canvas crece hacia abajo. La inversa resta el origen y divide por la escala; para Y invierte el signo. Es un par de fórmulas afines y hace posible que editar y arrastrar usen metros.

## Zoom con punto fijo

[Fuente, líneas 35–50](../../src/canvas/viewport.ts#L35-L50)

```ts
export function zoomViewport(
  view: Viewport,
  anchorX: number,
  anchorY: number,
  factor: number,
): Viewport {
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, view.scale * factor));
  if (scale === view.scale) return view;

  const ratio = scale / view.scale;
  return {
    scale,
    originX: anchorX - (anchorX - view.originX) * ratio,
    originY: anchorY - (anchorY - view.originY) * ratio,
  };
}
```

La línea 41 limita la escala. La línea 42 reutiliza la cámara si ya se llegó al límite. En 44 se calcula la razón escala nueva/anterior. Las líneas 47–48 reescalan la distancia entre ancla y origen, manteniendo bajo el ancla el mismo punto físico que antes.

## Ejemplo y comprobación

(2, 1) m se proyecta a (550, 230) con la cámara inicial. Usando ese píxel lógico como ancla, el zoom puede cambiar el origen y la escala pero (2, 1) sigue debajo del mismo píxel.

## Lecturas relacionadas

- [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md)
- [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
