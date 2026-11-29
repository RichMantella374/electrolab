# `src/canvas/canvasLabels.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/canvasLabels.ts)

Ubica textos y chips dentro de los límites lógicos del Canvas sin cubrir cargas ni otras etiquetas prioritarias.

## Contrato y relaciones

Exporta `createCanvasLabels(ctx, palette, scale)`, `CanvasLabels` y `vectorLabelPositions`. El colector de un fotograma ofrece `visible`, `reserve`, `add` y `paint`. Una etiqueta incluye texto, candidatos, prioridad y estilo opcional.

**Importaciones y cargas directas** · [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md).

## Cola y áreas reservadas

[Fuente, líneas 5–36](../../src/canvas/canvasLabels.ts#L5-L36)

```ts
type Box = { x: number; y: number; width: number; height: number };
type Label = {
  text: string;
  positions: Vector2[];
  priority: number;
  color?: string;
  size?: number;
  plain?: boolean;
  vector?: { origin: Vector2; direction: Vector2 };
};

export function createCanvasLabels(ctx: CanvasRenderingContext2D, palette: PlanePalette, scale: number) {
  const labels: Label[] = [];
  const occupied: Box[] = [];

  function visible({ x, y }: Vector2) {
    return x >= 0 && x <= PLANE_WIDTH && y >= 0 && y <= PLANE_HEIGHT;
  }

  return {
    visible,
    reserve({ x, y }: Vector2, radius: number) {
      occupied.push({ x: x - radius, y: y - radius, width: 2 * radius, height: 2 * radius });
    },
    add(label: Label) {
      labels.push(label);
    },
    paint() {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 1;
```

Las listas `labels` y `occupied` viven en el cierre de la función y se recrean cada vez que se dibuja. `reserve` representa un marcador como un cuadrado circundante. `ctx.save()` guarda el estilo para restaurarlo al finalizar. El origen del texto se ajusta al centro para que las posiciones propuestas representen centros.

## Medición y búsqueda de candidatos

[Fuente, líneas 38–65](../../src/canvas/canvasLabels.ts#L38-L65)

```ts
      for (const label of labels.sort((a, b) => b.priority - a.priority)) {
        const size = Math.round((label.size ?? 15) * scale);
        ctx.font = `600 ${size}px system-ui, sans-serif`;
        const width = Math.ceil(ctx.measureText(label.text).width) + (label.plain ? 4 : 14);
        const height = size + (label.plain ? 4 : 9);
        if (width > PLANE_WIDTH - 8) continue;

        const candidates = label.positions.map(({ x, y }) => ({
          x: Math.min(PLANE_WIDTH - width - 4, Math.max(4, x - width / 2)),
          y: Math.min(PLANE_HEIGHT - height - 4, Math.max(4, y - height / 2)),
          width, height,
        }));
        const box = candidates.find(candidate => {
          if (label.vector) {
            const { origin, direction } = label.vector;
            const dx = candidate.x + width / 2 - origin.x;
            const dy = candidate.y + height / 2 - origin.y;
            const distance = Math.abs(dx * direction.y - dy * direction.x);
            const clearance = (Math.abs(direction.y) * width + Math.abs(direction.x) * height) / 2 + 5;
            if (distance < clearance) return false;
          }
          return !occupied.some(other =>
            candidate.x < other.x + other.width + 2 && candidate.x + width + 2 > other.x &&
            candidate.y < other.y + other.height + 2 && candidate.y + height + 2 > other.y
          );
        });
        if (!box) continue;
        occupied.push(box);
```

- 38–42. Prioridad descendente y tamaño ajustado a pantalla. `measureText` y márgenes estiman la caja de contenido.
- 43–49. Se omiten textos más anchos que el plano y se limita la esquina de cada candidato a 4 píxeles de los bordes.
- 51–57. Para un vector unitario, el valor absoluto del producto cruzado mide la distancia perpendicular del centro del chip a la recta de la flecha. La proyección de la semianchura y semialtura más 5 píxeles protege del solapamiento.
- 59–62. La prueba eje por eje rechaza intersecciones con cajas ocupadas, con 2 píxeles de separación.
- 64–65. Se reserva el primer candidato que cumple. Si ninguno cumple, esa etiqueta se omite.

## Pintado y candidatos para flechas

[Fuente, líneas 67–92](../../src/canvas/canvasLabels.ts#L67-L92)

```ts
        if (!label.plain) {
          ctx.beginPath();
          ctx.roundRect(box.x, box.y, width, height, 5);
          ctx.fillStyle = palette.chip;
          ctx.fill();
          ctx.strokeStyle = label.color ?? palette.chipBorder;
          ctx.stroke();
        }
        ctx.fillStyle = label.color ?? palette.text;
        ctx.fillText(label.text, box.x + width / 2, box.y + height / 2);
      }

      ctx.restore();
    },
  };
}

export type CanvasLabels = ReturnType<typeof createCanvasLabels>;

export function vectorLabelPositions(start: Vector2, end: Vector2, direction: Vector2, side: number) {
  const perpendicular = { x: -direction.y, y: direction.x };
  return [0.72, 0.45, 0.93].flatMap(t => [side, -side].flatMap(sign => [22, 40, 62, 78].map(offset => ({
    x: start.x + (end.x - start.x) * t + perpendicular.x * offset * sign,
    y: start.y + (end.y - start.y) * t + perpendicular.y * offset * sign,
  }))));
}
```

Los chips usan un rectángulo redondeado con fondo y borde. El texto plano se pinta directamente. Al terminar se restaura el contexto. Para flechas, el vector perpendicular (−y, x) permite proponer ubicaciones a ambos lados en tres fracciones del tramo y cuatro separaciones. La lista de candidatos tiene un orden de preferencia fijo.

## Ejemplo y comprobación

Si P1 queda demasiado cerca del borde, se prueban otras ubicaciones y se limita la caja al plano. En escenas densas una etiqueta puede ocultarse sin quitar el elemento ni cambiar sus resultados.

## Lecturas relacionadas

- [`src/canvas/drawForceVectors.ts`](src-canvas-drawForceVectors-ts.md)
- [`src/canvas/drawFieldMeasurements.ts`](src-canvas-drawFieldMeasurements-ts.md)
- [`tests/canvasResolution.test.mjs`](tests-canvasResolution-test-mjs.md)
