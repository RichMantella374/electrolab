# `src/canvas/planePalette.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/planePalette.ts)

Define colores semánticos para el plano; los dibujantes reciben la misma paleta para conservar contraste y distinguir fuerzas, campos y geometría.

## Contrato y relaciones

Exporta `PlaneStyle`, `planePalettes` y `PlanePalette`. `typeof light` deriva la estructura de los colores a partir del objeto claro.

## Dos vistas con el mismo contrato

[Fuente, líneas 1–20](../../src/canvas/planePalette.ts#L1-L20)

```ts
export type PlaneStyle = 'phet' | 'modern';

const light = {
  background: '#ffffff', surface: '#f4f8fc', grid: '#d9e2ec', axis: '#6b8096',
  text: '#172638', chip: '#ffffff', chipBorder: '#b7c7d7',
  geometry: '#7c91a7', net: '#086657', force: '#364e78',
  dragRejected: '#a52745', fieldTotal: '#8a4107', fieldIndividual: '#9b5d16',
};

export const planePalettes = {
  phet: light,
  modern: {
    background: '#111d2c', surface: '#0a121d', grid: '#23364b', axis: '#6b85a0',
    text: '#e8f1fc', chip: '#152538', chipBorder: '#475f79',
    geometry: '#7189a4', net: '#79f3cd', force: '#b3caff',
    dragRejected: '#ff839b', fieldTotal: '#ffd078', fieldIndividual: '#e9aa66',
  },
};

export type PlanePalette = typeof light;
```

`phet` usa el objeto claro. `modern` aporta tonos oscuros. Las claves distinguen fondo, superficie, cuadrícula, ejes, texto, chips, geometría, fuerzas, campos y error de arrastre. Al pasar la paleta a Canvas se cambia solo la representación. Los rellenos por signo de carga viven en `chargeAppearance`.

## Ejemplo y comprobación

Cambiar la vista oscurece el fondo y aclara los textos del plano. La magnitud de fuerza calculada por el motor sigue siendo la misma.

## Lecturas relacionadas

- [`src/types/chargeAppearance.ts`](src-types-chargeAppearance-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
- [`src/canvas/drawFieldMeasurements.ts`](src-canvas-drawFieldMeasurements-ts.md)
