# `src/canvas/drawVertexAngles.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawVertexAngles.ts)

Coloca una etiqueta cerca del interior del ángulo medido en cada vértice.

## Contrato y relaciones

Exporta `drawVertexAngles(angles, view, labels)`. Usa el retorno de `vertexAngles` como tipo de entrada. Produce candidatos para el colector de etiquetas.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md).

## Proyección y bisectriz

[Fuente, líneas 6–19](../../src/canvas/drawVertexAngles.ts#L6-L19)

```ts
export function drawVertexAngles(angles: ReturnType<typeof vertexAngles>, view: Viewport, labels: CanvasLabels) {
  for (const { vertex, direction, degrees } of angles) {
    const point = toCanvasPoint(vertex, view);
    if (!labels.visible(point)) continue;
    labels.add({
      text: Number(degrees.toFixed(1)) + '°',
      priority: 3,
      positions: [42, 60, 78].map(radius => ({
        x: point.x + radius * Math.cos(direction),
        y: point.y - radius * Math.sin(direction),
      })),
    });
  }
}
```

Se proyecta cada vértice con la cámara y se omite si queda fuera de vista. El ángulo se representa con un decimal como máximo. Los radios 42, 60 y 78 son separaciones lógicas de los candidatos. X suma el coseno e Y resta el seno para compensar el eje de pantalla invertido.

## Ejemplo y comprobación

En un vértice con bisectriz a 45°, el primer candidato se ubica arriba y a la derecha del marcador. Si lo ocupa otra etiqueta, se pueden probar radios mayores.

## Lecturas relacionadas

- [`src/geometry/segments.ts`](src-geometry-segments-ts.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
