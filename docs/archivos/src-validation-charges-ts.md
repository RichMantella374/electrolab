# `src/validation/charges.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/validation/charges.ts)

Valida los números introducidos y comprueba que un conjunto de cargas produce posiciones y fuerzas representables.

## Contrato y relaciones

Exporta `finiteNumber(value)` como `number | null`, `hasPosition(charges,x,y,exceptId?)` como booleano y `validateConfiguration(charges)` como mensaje de error o `null`.

**Importaciones y cargas directas** · [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md).

## Entrada decimal y coincidencias exactas

[Fuente, líneas 5–14](../../src/validation/charges.ts#L5-L14)

```ts
export function finiteNumber(value: string) {
  const decimal = value.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(decimal)) return null;
  const parsed = Number(decimal);
  return Number.isFinite(parsed) ? parsed : null;
}

export function hasPosition(charges: readonly Charge[], x: number, y: number, exceptId?: number) {
  return charges.some(charge => charge.id !== exceptId && charge.x === x && charge.y === y);
}
```

La línea 6 recorta espacios y acepta coma decimal sustituyéndola por punto. La expresión regular requiere un decimal con signo opcional y permite un exponente; rechaza vacío y texto extra. `Number.isFinite` descarta desbordamientos como `1e309`. `some` termina cuando encuentra una coincidencia de X e Y, excluyendo el ID editado.

## Validación estructural y cálculo de prueba

[Fuente, líneas 16–40](../../src/validation/charges.ts#L16-L40)

```ts
export function validateConfiguration(charges: Charge[]) {
  for (const charge of charges) {
    if (![charge.q, charge.x * MAX_SCALE, charge.y * MAX_SCALE].every(Number.isFinite)) {
      return 'Los valores están fuera del rango numérico del simulador.';
    }
    if (hasPosition(charges, charge.x, charge.y, charge.id)) {
      return 'Dos cargas no pueden ocupar la misma posición.';
    }
  }

  // El motor usa números de doble precisión. Rechazamos configuraciones que
  // desbordan su rango antes de guardarlas o dibujarlas.
  for (const charge of charges) {
    try {
      const { contributions, magnitude } = calculateForces(charges, charge.id);
      if (Number.isFinite(magnitude) && contributions.every(({ distance, force }) =>
        Number.isFinite(distance) && Number.isFinite(force.x) && Number.isFinite(force.y)
      )) continue;
    } catch {
      return 'La separación entre las cargas es demasiado pequeña para el cálculo.';
    }
    return 'Los valores están fuera del rango numérico del simulador.';
  }
  return null;
}
```

En 17–24 se verifica q, la proyección máxima de X e Y y la colisión de pares. En 28–33, cada carga actúa como objetivo para validar magnitud y componentes de todas las contribuciones, incluso si esa carga no está seleccionada. Un `catch` transforma la excepción del motor en un mensaje. El primer fallo detiene la validación. El costo aumenta cuadráticamente con el número de cargas.

## Ejemplo y comprobación

El texto ` -0,25 ` se convierte en −0,25. `1m` e `Infinity` se rechazan. Dos cargas en (1, 0) se rechazan incluso si una es neutra.

## Lecturas relacionadas

- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/simulation/placement.ts`](src-simulation-placement-ts.md)
- [`src/validation/measurements.ts`](src-validation-measurements-ts.md)
