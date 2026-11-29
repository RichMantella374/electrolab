# `src/canvas/canvasResolution.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/canvasResolution.ts)

Conecta los píxeles CSS del navegador con las coordenadas lógicas del plano y calcula el tamaño del búfer HiDPI.

## Contrato y relaciones

Exporta las dimensiones lógicas, `canvasResolution(width,height,devicePixelRatio)`, `clientToPlane(x,y,rect)` y `containsClientPoint(x,y,rect)`. El rectángulo viene de `getBoundingClientRect`.

**Importaciones y cargas directas** · [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Tamaño lógico y búfer

[Fuente, líneas 3–12](../../src/canvas/canvasResolution.ts#L3-L12)

```ts
export const PLANE_WIDTH = 900;
export const PLANE_HEIGHT = 560;

export function canvasResolution(width: number, height: number, devicePixelRatio: number) {
  const density = Math.min(devicePixelRatio || 1, 2, 2400 / Math.max(width, height, 1));
  return {
    width: Math.max(1, Math.round(width * density)),
    height: Math.max(1, Math.round(height * density)),
  };
}
```

900 × 560 fija la referencia del dibujo. La resolución toma el menor valor entre la densidad disponible, 2 y el factor para que el mayor lado no exceda 2400 muestras. Redondea ambos ejes y garantiza al menos un píxel. La densidad cambia nitidez y memoria, no metros ni zoom lógico.

## Puntero y límites

[Fuente, líneas 14–23](../../src/canvas/canvasResolution.ts#L14-L23)

```ts
export function clientToPlane(x: number, y: number, rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>): Vector2 {
  return {
    x: (x - rect.left) * PLANE_WIDTH / rect.width,
    y: (y - rect.top) * PLANE_HEIGHT / rect.height,
  };
}

export function containsClientPoint(x: number, y: number, rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>) {
  return x >= rect.left && x < rect.left + rect.width && y >= rect.top && y < rect.top + rect.height;
}
```

La posición de cliente y el rectángulo están en píxeles CSS. Se resta la esquina del Canvas y se usa una regla de tres para obtener X e Y lógicos. Al no usar DPR en esta fórmula, el mismo gesto conserva su significado en pantallas de diferente densidad. La prueba de inclusión toma borde izquierdo y superior y excluye derecho e inferior. El consumidor pasa un rectángulo visible de ancho y alto positivos antes de convertir.

## Ejemplo y comprobación

Un Canvas de 450 × 280 CSS a densidad 2 usa 900 × 560 píxeles internos. Un puntero en su centro sigue representando (450, 280) lógicos.

## Lecturas relacionadas

- [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
- [`tests/canvasResolution.test.mjs`](tests-canvasResolution-test-mjs.md)
