# `src/canvas/drawFieldMeasurements.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawFieldMeasurements.ts)

Muestra el punto de observación como un rombo ámbar y dibuja sus vectores de campo individuales y totales.

## Contrato y relaciones

Exporta `MEASUREMENT_HIT_RADIUS = 17` y `drawFieldMeasurements`. Recibe contexto, mediciones, ID seleccionado, capas, proyector, paleta, colector de etiquetas, escala del símbolo y datos opcionales del arrastre.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md).

## Construcción de la lista

[Fuente, líneas 21–35](../../src/canvas/drawFieldMeasurements.ts#L21-L35)

```ts
  const vectors = measurements.flatMap(({ point, result }) => {
    if (!result.ok) return [];
    return [
      ...result.contributions.map(({ sourceId, field, magnitude: size }) => ({ field, size, label: `E · q${sourceId}`, total: false })),
      { field: result.total, size: result.magnitude, label: 'E total', total: true },
    ].flatMap(vector => vector.size > 0 ? [{ ...vector, origin: project(point) }] : []);
  });

  const max = vectors.reduce((largest, vector) => Math.max(largest, vector.size), 0);
  const prior: typeof vectors = [];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
```

Un resultado inválido no genera flechas. Cada resultado válido aporta cero o más elementos con magnitud positiva. El máximo visual es común a todos los puntos y se calcula antes de aplicar visibilidad de capas; así ocultar aportes no cambia el tamaño de la flecha total.

## Dirección y escala comprimida

[Fuente, líneas 37–76](../../src/canvas/drawFieldMeasurements.ts#L37-L76)

```ts
  for (const vector of vectors) {
    const { field, origin, size, total, label } = vector;
    if (!(total ? layers.total : layers.individual)) continue;

    const ux = field.x / size;
    const uy = -field.y / size;
    const parallel = prior.filter(other => other.origin.x === origin.x && other.origin.y === origin.y &&
      ux * (other.field.x / other.size) - uy * (other.field.y / other.size) > 0.98).length;
    prior.push(vector);
    const lane = Math.min(15, Math.ceil(parallel / 2) * 7) * (parallel % 2 ? 1 : -1);
    const startX = origin.x + 13 * ux - lane * uy;
    const startY = origin.y + 13 * uy + lane * ux;
    const length = Math.max(12, 100 * Math.sqrt(size / max));
    const endX = startX + length * ux;
    const endY = startY + length * uy;
    const head = total ? 9 : 6;
    const color = total ? palette.fieldTotal : palette.fieldIndividual;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.moveTo(endX - head * ux - head * uy / 2, endY - head * uy + head * ux / 2);
    ctx.lineTo(endX, endY);
    ctx.lineTo(endX - head * ux + head * uy / 2, endY - head * uy - head * ux / 2);
    ctx.strokeStyle = palette.chip;
    ctx.lineWidth = total ? 6 : 4;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = total ? 3 : 1.75;
    ctx.stroke();

    const start = { x: startX, y: startY };
    const end = { x: endX, y: endY };
    if (length >= 32 && (annotations.visible(start) || annotations.visible(end))) {
      annotations.add({
        text: label, color, priority: total ? 4 : 2, size: 15,
        vector: { origin: start, direction: { x: ux, y: uy } },
        positions: vectorLabelPositions(start, end, { x: ux, y: uy }, total || lane < 0 ? -1 : 1),
      });
    }
```

- 39. Las capas separan resultantes de aportes.
- 41–46. Se normaliza el campo, se invierte Y y se separan vectores casi paralelos que salen del mismo punto.
- 47–51. La flecha se desplaza desde el centro y se escala a `max(12, 100 × √(magnitud/máximo))`. La raíz cuadrada ayuda a leer campos débiles y el mínimo evita flechas imperceptibles.
- 52–66. Se dibuja una punta y dos trazos de contraste. Total e individual usan colores de campo y grosores propios.
- 68–75. Se encolan etiquetas solo si la longitud y la visibilidad lo permiten.

## Marcador de observación

[Fuente, líneas 79–117](../../src/canvas/drawFieldMeasurements.ts#L79-L117)

```ts
  for (const { point } of measurements) {
    const { x, y } = project(point);
    const dragging = point.id === draggingId;
    const selected = point.id === selectedId;
    const radius = dragging ? 14 : 12;
    annotations.reserve({ x, y }, radius + (selected ? 7 : 2));
    if (selected || dragging) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, 2 * Math.PI);
      ctx.strokeStyle = dragging && rejected ? palette.dragRejected : palette.fieldTotal;
      ctx.lineWidth = dragging ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - radius, y);
    ctx.closePath();
    ctx.fillStyle = '#ffd078';
    ctx.fill();
    ctx.strokeStyle = dragging && rejected ? palette.dragRejected : palette.fieldTotal;
    ctx.lineWidth = point.id === selectedId ? 3 : 2;
    ctx.stroke();

    if (symbolScale >= 0.54) {
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillStyle = '#312317';
      ctx.fillText('P', x, y);
    }

    if (layers.labels && annotations.visible({ x, y })) {
      annotations.add({
        text: `P${point.id}`, color: palette.fieldTotal, priority: selected ? 7 : 6,
        positions: [-34, 34, -51, 51].flatMap(offset => [
          { x, y: y + offset }, { x: x + offset, y },
        ]),
      });
    }
```

El rombo se dibuja con cuatro vértices. Selección y arrastre agregan un anillo; el indicador de error cambia el contorno del elemento arrastrado. Si la proporción del tamaño visible alcanza 0,54 se pinta la P central. La capa de etiquetas controla el chip externo Pn y el colector evita que se superponga con el rombo. El punto se dibuja aunque su resultado sea inválido.

## Ejemplo y comprobación

Con un máximo de 100 N/C, un aporte de 25 N/C se dibuja con 50 píxeles lógicos; la mitad visual representa una cuarta parte del campo máximo en este esquema.

## Lecturas relacionadas

- [`src/physics/electricField.ts`](src-physics-electricField-ts.md)
- [`src/components/FieldResults.tsx`](src-components-FieldResults-tsx.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
