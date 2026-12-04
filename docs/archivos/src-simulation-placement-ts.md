# `src/simulation/placement.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/simulation/placement.ts)

Crea cargas y puntos a partir de la paleta o de coordenadas ya convertidas a metros.

## Contrato y relaciones

Exporta el tipo `PaletteElement` y `placeElement(state, element, position)`. Devuelve un objeto con `state` válido o con `error`. El llamador registra la operación y actualiza la herramienta cuando corresponde.

**Importaciones y cargas directas** · [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md), [`src/validation/measurements.ts`](src-validation-measurements-ts.md), [`src/simulation/history.ts`](src-simulation-history-ts.md).

## Normalización, altas e identificadores

[Fuente, líneas 6–20](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/simulation/placement.ts#L6-L20)

```ts
export type PaletteElement = 1 | -1 | 0 | 'point';

export function placeElement(state: Experiment, element: PaletteElement, position: Vector2) {
  const coordinates = { ...position, y: state.dimension === '1D' ? 0 : position.y };
  if (element === 'point') {
    const id = state.nextPointId;
    const points = [...state.points, { ...coordinates, id }];
    const error = validateMeasurements(points, state.charges);
    return error ? { error } : { state: { ...state, points, nextPointId: id + 1, selectedPointId: id } };
  }
  const id = state.nextChargeId;
  const charges = [...state.charges, { ...coordinates, id, q: element }];
  const error = validateConfiguration(charges) ?? validateMeasurements(state.points, charges);
  return error ? { error } : { state: { ...state, charges, nextChargeId: id + 1, selectedId: id } };
}
```

- 6. Los literales 1, −1 y 0 son magnitudes iniciales en µC; `point` representa observación.
- 9. El mundo 1D conserva X y fuerza Y a cero antes de validar.
- 10–14. El punto usa su contador, valida contra cargas y puntos y se selecciona si se acepta.
- 16–19. La carga usa su propio contador. Se validan fuerzas y campos y se selecciona la nueva carga sin cambiar la selección de punto.
- El operador `??` ejecuta la segunda validación solo cuando la anterior devolvió `null`. Las expansiones construyen colecciones nuevas; un error conserva la instantánea original.

## Ejemplo y comprobación

Si el próximo ID de carga es 7 y se elige `0`, una colocación válida crea q7 neutra y deja el siguiente ID en 8. La misma posición ocupada por una observación se rechaza.

## Auditoría de la versión 1.0

La colocación comprueba que el próximo contador siga dentro del rango que acepta el formato JSON v1. Si el contador del tipo solicitado está agotado, se devuelve un error antes de crear el elemento o registrar la acción. [Implementación actual](../../src/simulation/placement.ts) · [Formato JSON](../03-experimentos-json.md)

## Lecturas relacionadas

- [`src/components/ElementPalette.tsx`](src-components-ElementPalette-tsx.md)
- [`src/simulation/history.ts`](src-simulation-history-ts.md)
- [`src/validation/charges.ts`](src-validation-charges-ts.md)
- [`src/validation/measurements.ts`](src-validation-measurements-ts.md)
