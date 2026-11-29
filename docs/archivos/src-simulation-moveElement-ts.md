# `src/simulation/moveElement.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/simulation/moveElement.ts)

Aplica una muestra de movimiento a una escena en metros y conserva la última posición válida cuando el destino se rechaza.

## Contrato y relaciones

Exporta `MovableElement`, `Scene` y `moveElement(scene, element, position, dimension)`. Devuelve una escena con cargas, puntos y mensaje de arrastre. App integra ese resultado en el estado completo del historial.

**Importaciones y cargas directas** · [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md), [`src/validation/measurements.ts`](src-validation-measurements-ts.md).

## Localización y movimiento sin efecto

[Fuente, líneas 8–23](../../src/simulation/moveElement.ts#L8-L23)

```ts
export type MovableElement = { kind: 'charge' | 'point'; id: number };

export type Scene = {
  charges: Charge[];
  points: MeasurementPoint[];
  dragError: string | null;
};

export function moveElement(scene: Scene, element: MovableElement, position: Vector2, dimension: Dimension): Scene {
  const collection = element.kind === 'charge' ? scene.charges : scene.points;
  const current = collection.find(item => item.id === element.id);
  if (!current) return scene;

  const { x } = position;
  const y = dimension === '1D' ? 0 : position.y;
  if (current.x === x && current.y === y) return scene.dragError ? { ...scene, dragError: null } : scene;
```

`kind` diferencia q1 de P1. La línea 18 localiza el ID en una sola colección. Si falta, se devuelve la escena. La línea 22 impone y = 0 en 1D. Si las coordenadas coinciden se despeja un posible aviso anterior sin mover nada.

## Candidato y conservación del estado anterior

[Fuente, líneas 25–36](../../src/simulation/moveElement.ts#L25-L36)

```ts
  const charges = element.kind === 'charge'
    ? scene.charges.map(charge => charge.id === element.id ? { ...charge, x, y } : charge)
    : scene.charges;
  const points = element.kind === 'point'
    ? scene.points.map(point => point.id === element.id ? { ...point, x, y } : point)
    : scene.points;
  const error = (element.kind === 'charge' ? validateConfiguration(charges) : null) ??
    validateMeasurements(points, charges);

  if (error) return error === scene.dragError ? scene : { ...scene, dragError: error };
  return { charges, points, dragError: null };
}
```

En 25–30, `map` copia únicamente el elemento que se mueve; la colección ajena al gesto se reutiliza. La línea 31 verifica fuerzas al mover una carga y la 32 valida observaciones con el candidato. Si hay error, la línea 34 conserva las colecciones anteriores. Si pasa, la línea 35 devuelve ambas colecciones válidas y limpia el aviso.

## Ejemplo y comprobación

Si q1 pasa por (0, 1) m y luego intenta ubicarse en la posición de P1, permanece en (0, 1) m. Si el gesto se cancela, el historial de App recupera la posición del inicio.

## Lecturas relacionadas

- [`src/simulation/history.ts`](src-simulation-history-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
- [`src/validation/measurements.ts`](src-validation-measurements-ts.md)
- [`tests/pointerDrag.test.mjs`](tests-pointerDrag-test-mjs.md)
