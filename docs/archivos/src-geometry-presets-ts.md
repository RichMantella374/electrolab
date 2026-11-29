# `src/geometry/presets.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/geometry/presets.ts)

Genera configuraciones de ejemplo en coordenadas físicas y declara sus conexiones geométricas. La geometría se conserva por identificador al mover las cargas.

## Contrato y relaciones

Exporta `Dimension`, `Preset`, `GeometryEdge`, `Configuration` y `createConfiguration(preset, first, second)`. `first` y `second` son distancias en m; el formulario decide cuáles pedir y las valida.

**Importaciones y cargas directas** · [`src/types/Charge.ts`](src-types-Charge-ts.md).

## Coordenadas de las figuras

[Fuente, líneas 3–15](../../src/geometry/presets.ts#L3-L15)

```ts
export type Dimension = '1D' | '2D';
export type Preset = 'pair' | 'line' | 'triangle' | 'square';
export type GeometryEdge = { from: number; to: number; kind: 'side' | 'diagonal' };
export type Configuration = { charges: Charge[]; dimension: Dimension; edges: GeometryEdge[] };

export function createConfiguration(preset: Preset, first: number, second: number): Configuration {
  const half = first / 2;
  const points = {
    pair: [[-half, 0], [half, 0]],
    line: [[-first, 0], [0, 0], [second, 0]],
    triangle: [[-half, -half], [half, -half], [0, half]],
    square: [[-half, -half], [half, -half], [half, half], [-half, half]],
  }[preset];
```

`Dimension` y `Preset` son uniones de literales. Cada vértice se escribe como un par [x, y]. `first/2` permite centrar el par, el triángulo y el cuadrado según los desplazamientos de la tabla. Para tres cargas en línea, las separaciones consecutivas son `first` y `second`.

## Cargas, lados y diagonales

[Fuente, líneas 17–27](../../src/geometry/presets.ts#L17-L27)

```ts
  const charges = points.map(([x, y], index) => ({ id: index + 1, x, y, q: index % 2 ? -1 : 1 }));
  const edges: GeometryEdge[] = charges.slice(1).map(({ id }) => ({ from: id - 1, to: id, kind: 'side' }));
  if (preset === 'triangle' || preset === 'square') {
    edges.push({ from: charges.length, to: 1, kind: 'side' });
  }
  if (preset === 'square') {
    edges.push({ from: 1, to: 3, kind: 'diagonal' }, { from: 2, to: 4, kind: 'diagonal' });
  }

  return { charges, dimension: preset === 'pair' || preset === 'line' ? '1D' : '2D', edges };
}
```

- 17. `map` convierte pares en cargas numeradas desde 1 y alterna +1 y −1 µC según la paridad del índice.
- 18. `slice(1)` crea una copia parcial para unir cada vértice con el anterior.
- 19–24. Triángulo y cuadrado cierran el borde. El cuadrado añade 1–3 y 2–4 como diagonales.
- 26. Las configuraciones en línea comienzan en 1D. Las figuras retornan 2D.

## Ejemplo y comprobación

Un cuadrado de lado 2 m tiene vértices en (±1, ±1) m, cuatro lados de 2 m y dos diagonales de 2√2 m. El generador crea las conexiones; las distancias se vuelven a calcular a partir de las posiciones.

## Lecturas relacionadas

- [`src/geometry/segments.ts`](src-geometry-segments-ts.md)
- [`src/components/ConfigurationSelector.tsx`](src-components-ConfigurationSelector-tsx.md)
