# `src/validation/measurements.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/validation/measurements.ts)

Impide colocar un punto sobre una carga, repetir la posición de otro punto o conservar mediciones fuera del rango numérico.

## Contrato y relaciones

Exporta `validateMeasurement(point, charges)` y `validateMeasurements(points, charges)`. Ambas devuelven un mensaje en español o `null`.

**Importaciones y cargas directas** · [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Una observación

[Fuente, líneas 7–15](../../src/validation/measurements.ts#L7-L15)

```ts
export function validateMeasurement(point: Vector2, charges: readonly Charge[]) {
  if (!Number.isFinite(point.x * MAX_SCALE) || !Number.isFinite(point.y * MAX_SCALE)) {
    return 'Introduce coordenadas dentro del rango numérico del simulador.';
  }
  if (charges.some(charge => charge.x === point.x && charge.y === point.y)) {
    return 'El punto coincide con una carga fuente.';
  }
  return calculateElectricField(charges, point).ok ? null : 'El campo queda fuera del rango numérico.';
}
```

Las líneas 8–10 comprueban que las coordenadas siguen siendo finitas al usar el zoom máximo. Las líneas 11–13 comparan posiciones exactas. La línea 14 exige que el resultado del motor tenga `ok: true`, incluyendo el caso de campo cero.

## Conjunto de puntos

[Fuente, líneas 17–27](../../src/validation/measurements.ts#L17-L27)

```ts
export function validateMeasurements(points: readonly MeasurementPoint[], charges: readonly Charge[]) {
  const positions = new Set<string>();
  for (const point of points) {
    const error = validateMeasurement(point, charges);
    const key = `${point.x}:${point.y}`;
    if (positions.has(key)) return `P${point.id} coincide con otro punto de medición.`;
    positions.add(key);
    if (error) return `P${point.id}: ${error}`;
  }
  return null;
}
```

Un `Set` recuerda claves construidas con X e Y. Para cada punto se valida el campo, se verifica la clave y, si hay error, se identifica el punto en el mensaje. Las llamadas desde el historial de escena y las ediciones usan el conjunto completo cuando una operación puede afectar varios puntos.

## Ejemplo y comprobación

Proyectar P1 (2, 1) y P2 (2, −1) a Y = 0 produce dos claves iguales y se rechaza. Un punto en el origen con cargas fuera del origen puede medir cero válidamente.

## Lecturas relacionadas

- [`src/physics/electricField.ts`](src-physics-electricField-ts.md)
- [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md)
- [`src/App.tsx`](src-App-tsx.md)
