# `src/types/MeasurementPoint.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/types/MeasurementPoint.ts)

Define una posición de observación y separa sus datos de los de una carga.

## Contrato y relaciones

Exporta tres tipos. `MeasurementPoint` agrega un identificador a `Vector2`. `FieldMeasurement` combina un punto y la respuesta discriminada del motor. `FieldLayers` describe controles visuales.

**Importaciones y cargas directas** · [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Punto, resultado y capas

[Fuente, líneas 4–6](../../src/types/MeasurementPoint.ts#L4-L6)

```ts
export type MeasurementPoint = Vector2 & { id: number };
export type FieldMeasurement = { point: MeasurementPoint; result: ElectricFieldResult };
export type FieldLayers = { individual: boolean; total: boolean; labels: boolean };
```

El operador `&` exige los campos de ambos tipos. P1 y q1 pueden coexistir porque tienen clases de entidad distintas. `FieldMeasurement.result` puede contener un campo válido o un motivo de error. Las banderas `individual`, `total` y `labels` deciden qué se pinta; los cálculos se derivan aparte.

## Ejemplo y comprobación

P1 en (0, 0) aporta una posición en metros al motor. El punto por sí mismo no aporta carga eléctrica.

## Lecturas relacionadas

- [`src/components/FieldResults.tsx`](src-components-FieldResults-tsx.md)
- [`src/canvas/drawFieldMeasurements.ts`](src-canvas-drawFieldMeasurements-ts.md)
- [`src/simulation/selection.ts`](src-simulation-selection-ts.md)
