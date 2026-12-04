# `src/physics/electricField.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/physics/electricField.ts)

Evalúa el campo eléctrico neto producido por cargas puntuales en una posición de observación. Sus resultados se expresan en N/C y dependen de las cargas fuente.

## Contrato y relaciones

Exporta `FieldContribution`, `ElectricFieldResult` y `calculateElectricField(charges, point)`. La unión discriminada por `ok` obliga al consumidor a distinguir el resultado válido de `source` o `range`.

**Importaciones y cargas directas** · [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Dirección y casos inválidos

[Fuente, líneas 5–21](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/electricField.ts#L5-L21)

```ts
const K = 8.99e9;

export type FieldContribution = { sourceId: number; field: Vector2; magnitude: number; direction: number | null };

export type ElectricFieldResult =
  | { ok: true; contributions: FieldContribution[]; total: Vector2; magnitude: number; direction: number | null }
  | { ok: false; reason: 'source' | 'range' };

function direction(field: Vector2, size: number) {
  return size === 0 ? null : Math.atan2(field.y, field.x) * 180 / Math.PI;
}

export function calculateElectricField(charges: readonly Charge[], point: Vector2): ElectricFieldResult {
  if (charges.some(source => source.x === point.x && source.y === point.y)) {
    return { ok: false, reason: 'source' };
  }
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return { ok: false, reason: 'range' };
```

La línea 5 define K en N·m²/C². Las líneas 7–11 describen la dirección en grados o `null`. La línea 14 usa `atan2(y, x)` para conservar cuadrantes y multiplicar por 180/π. Una magnitud nula no tiene dirección. Las líneas 18–21 rechazan primero la coincidencia con cualquier fuente, incluso neutra, y después coordenadas no finitas.

## Campo individual y suma

[Fuente, líneas 23–41](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/electricField.ts#L23-L41)

```ts
  const contributions: FieldContribution[] = [];
  let total = { x: 0, y: 0 };

  for (const source of charges) {
    const dx = point.x - source.x;
    const dy = point.y - source.y;
    const distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance)) return { ok: false, reason: 'range' };

    // Campo radial en N/C, multiplicado por el vector unitario fuente → punto.
    const strength = source.q === 0 ? 0 : (source.q * 1e-6 * K / distance) / distance;
    const field = { x: strength * (dx / distance) || 0, y: strength * (dy / distance) || 0 };
    const size = magnitude(field);
    if (!Number.isFinite(strength) || !Number.isFinite(size)) {
      return { ok: false, reason: 'range' };
    }
    contributions.push({ sourceId: source.id, field, magnitude: size, direction: direction(field, size) });
    total = add(total, field);
  }
```

- 23–24. Se parte de una lista vacía y el vector cero.
- 26–30. Para cada fuente se calcula el vector d desde la fuente al punto, su norma r y se valida su finitud.
- 33. `source.q * 1e-6` convierte la carga y las dos divisiones por r producen el campo radial K·q/r². Una fuente neutra produce campo radial cero.
- 34. Multiplicar por d/r aplica la dirección. `|| 0` normaliza componentes nulas; la fuerza radial y la norma pasan la validación de finitud siguiente.
- 35–39. Se calcula magnitud y dirección para cada fuente y se guarda su ID.
- 40. La suma vectorial reúne los aportes. Un punto de observación no tiene valor q propio.

## Resultado total

[Fuente, líneas 43–52](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/electricField.ts#L43-L52)

```ts
  const size = magnitude(total);
  if (!Number.isFinite(size)) return { ok: false, reason: 'range' };
  return {
    ok: true,
    contributions,
    total,
    magnitude: size,
    direction: direction(total, size),
  };
}
```

Se comprueba la norma del total, que también puede desbordarse aunque los aportes sean representables. `ok: true` incluye componentes, magnitud y dirección del total. Una lista de fuentes vacía da campo cero con dirección nula.

## Ejemplo y comprobación

En (2, 0), una fuente de +2 µC en (0, 0) produce (4495, 0) N/C. Otra de +2 µC en (2, −2) aporta (0, 4495) N/C. El total mide 4495√2 N/C y apunta a 45°. Con una prueba de +1 µC, F = qE = (0,004495, 0,004495) N.

## Auditoría de la versión 1.0

La implementación actual conserva la ruta radial directa en el rango normal. Cuando la conversión de µC, el campo radial o la componente del vector unitario salen de ese rango, evalúa la componente con la misma expresión vectorial en forma logarítmica. Así puede conservar aportes finitos aunque un factor intermedio se desborde o se redondee a cero. Se valida la magnitud de cada aporte y la del total. [Implementación actual](../../src/physics/electricField.ts) · [Cálculo de componentes](../../src/physics/radialComponent.ts)

## Lecturas relacionadas

- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/validation/measurements.ts`](src-validation-measurements-ts.md)
- [`src/canvas/drawFieldMeasurements.ts`](src-canvas-drawFieldMeasurements-ts.md)
- [`tests/electricField.test.mjs`](tests-electricField-test-mjs.md)
