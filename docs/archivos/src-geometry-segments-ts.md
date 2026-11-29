# `src/geometry/segments.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/geometry/segments.ts)

Transforma las cargas y conexiones guardadas en segmentos evaluables y produce medidas geométricas para dibujo y paneles.

## Contrato y relaciones

Exporta `GeometryLayers`, `geometrySegments(charges, selected, edges, layers)`, `formatLength(value)` y `vertexAngles(charges, edges)`. Las distancias se calculan en el espacio físico.

**Importaciones y cargas directas** · [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md).

## Identidad de cada segmento

[Fuente, líneas 11–39](../../src/geometry/segments.ts#L11-L39)

```ts
export function geometrySegments(
  charges: readonly Charge[],
  selected: Charge | undefined,
  edges: readonly GeometryEdge[],
  layers: GeometryLayers,
) {
  const byId = new Map(charges.map(charge => [charge.id, charge]));
  const segments = new Map<string, { start: Charge; end: Charge; kind: GeometryEdge['kind'] | 'selection'; distance: number }>();

  function add(start: Charge, end: Charge, kind: GeometryEdge['kind'] | 'selection') {
    const key = start.id < end.id ? `${start.id}:${end.id}` : `${end.id}:${start.id}`;
    segments.set(key, { start, end, kind, distance: Math.hypot(end.x - start.x, end.y - start.y) });
  }

  if (layers.connections && selected) {
    for (const charge of charges) {
      if (charge.id !== selected.id) add(selected, charge, 'selection');
    }
  }

  for (const edge of edges) {
    if (edge.kind === 'side' ? !layers.sides : !layers.diagonals) continue;
    const start = byId.get(edge.from);
    const end = byId.get(edge.to);
    if (start && end) add(start, end, edge.kind);
  }

  return [...segments.values()];
}
```

La línea 17 indexa cargas por ID mediante `Map`. En 20–23, ordenar el par de identificadores evita duplicados aunque cambie el sentido de los extremos. `Math.hypot` mide la distancia euclídea. Las líneas 25–29 agregan conexiones de selección cuando corresponde. Las líneas 31–35 filtran por capas y agregan lados o diagonales con sus extremos actuales. Por el orden de escritura, un lado o diagonal reemplaza una conexión del mismo par. Las aristas con un extremo inexistente se omiten.

## Formato de presentación

[Fuente, líneas 41–47](../../src/geometry/segments.ts#L41-L47)

```ts
const decimalLength = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 3, useGrouping: false });
const scientificLength = new Intl.NumberFormat('es-MX', { notation: 'scientific', maximumFractionDigits: 3 });

export function formatLength(value: number) {
  const absolute = Math.abs(value);
  return (absolute !== 0 && (absolute < 0.001 || absolute >= 1e6) ? scientificLength : decimalLength).format(value);
}
```

`Intl.NumberFormat` aplica configuración regional es-MX. En el intervalo decimal se muestran hasta tres decimales. Un valor distinto de cero con magnitud inferior a 0,001 o igual o superior a 10⁶ usa notación científica local. La función devuelve texto y conserva el número físico original.

## Ángulo menor y bisectriz

[Fuente, líneas 49–65](../../src/geometry/segments.ts#L49-L65)

```ts
export function vertexAngles(charges: readonly Charge[], edges: readonly GeometryEdge[]) {
  const sides = edges.filter(edge => edge.kind === 'side');
  if (sides.length < 3) return [];

  return charges.flatMap(vertex => {
    const neighbors = sides.flatMap(edge => edge.from === vertex.id ? [edge.to] : edge.to === vertex.id ? [edge.from] : []);
    if (neighbors.length !== 2) return [];
    const first = charges.find(charge => charge.id === neighbors[0]);
    const second = charges.find(charge => charge.id === neighbors[1]);
    if (!first || !second) return [];

    const a = Math.atan2(first.y - vertex.y, first.x - vertex.x);
    const b = Math.atan2(second.y - vertex.y, second.x - vertex.x);
    const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return [{ vertex, direction: a + turn / 2, degrees: Math.abs(turn * 180 / Math.PI) }];
  });
}
```

- 50–51. Se cuentan solo lados y se pide un mínimo de tres.
- 53–58. `flatMap` permite devolver cero o un ángulo por carga. Se requieren exactamente dos vecinos existentes.
- 60–61. `atan2` obtiene los ángulos de ambos rayos en radianes en el sistema físico.
- 62. `atan2(sin Δ, cos Δ)` normaliza su diferencia al giro corto.
- 63. `a + turn / 2` orienta la etiqueta hacia la bisectriz y `abs(turn × 180/π)` da el ángulo menor en grados. Tras arrastrar vértices, el método sigue midiendo el ángulo menor local.

## Ejemplo y comprobación

Para (−1, −1) m con vecinos (1, −1) y (−1, 1), los rayos están en 0 y π/2. La bisectriz está en π/4 y el ángulo mide 90°.

## Lecturas relacionadas

- [`src/geometry/presets.ts`](src-geometry-presets-ts.md)
- [`src/canvas/drawConnections.ts`](src-canvas-drawConnections-ts.md)
- [`src/canvas/drawVertexAngles.ts`](src-canvas-drawVertexAngles-ts.md)
