# `src/canvas/drawConnections.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawConnections.ts)

Representa relaciones geométricas y separa el trazo de sus etiquetas de distancia.

## Contrato y relaciones

Exporta `drawConnections(ctx, connections, palette)` y `drawDistanceLabels(connections, labels)`. El tipo interno `Connection` recibe extremos ya proyectados y una distancia física calculada previamente.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Trazos sin punta

[Fuente, líneas 6–27](../../src/canvas/drawConnections.ts#L6-L27)

```ts
type Connection = {
  start: Vector2;
  end: Vector2;
  distance: number;
  kind: 'side' | 'diagonal' | 'selection';
};

export function drawConnections(ctx: CanvasRenderingContext2D, connections: readonly Connection[], palette: PlanePalette) {
  ctx.save();
  ctx.lineWidth = 1.25;

  for (const { start, end, kind } of connections) {
    ctx.strokeStyle = palette.geometry;
    ctx.setLineDash(kind === 'side' ? [7, 3] : kind === 'diagonal' ? [2, 5] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  ctx.restore();
}
```

`kind` distingue lados, diagonales y enlaces de selección. `setLineDash` cambia el patrón entre clases. Cada segmento abre un camino con `beginPath`, fija puntos con `moveTo` y `lineTo` y pinta mediante `stroke`. `save` y `restore` impiden que los guiones afecten a otras capas.

## Distancias en metros

[Fuente, líneas 29–45](../../src/canvas/drawConnections.ts#L29-L45)

```ts
export function drawDistanceLabels(connections: readonly Connection[], labels: CanvasLabels) {
  for (const { start, end, distance } of connections) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    if (!length || !labels.visible(mid)) continue;
    labels.add({
      text: `${formatLength(distance)} m`,
      priority: 3,
      positions: [20, -20, 38, -38].flatMap(offset => [0, -0.2, 0.2].map(t => ({
        x: mid.x - dy / length * offset + t * dx,
        y: mid.y + dx / length * offset + t * dy,
      }))),
    });
  }
}
```

El punto medio se calcula en el plano lógico. La longitud lógica solo sirve para normalizar el vector perpendicular usado en desplazamientos de la etiqueta. La cifra que muestra el chip viene de `distance`, que ya está en metros. Se omiten segmentos de longitud nula o con punto medio fuera de vista.

## Ejemplo y comprobación

Dos cargas separadas 2 m pueden proyectarse a 100 o 200 píxeles lógicos. La etiqueta sigue mostrando «2 m» cuando cambia el zoom.

## Lecturas relacionadas

- [`src/geometry/segments.ts`](src-geometry-segments-ts.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
- [`src/canvas/drawForceVectors.ts`](src-canvas-drawForceVectors-ts.md)
