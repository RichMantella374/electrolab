# `src/components/Icon.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/Icon.tsx)

Ofrece iconos SVG de trazo sin librerías adicionales.

## Contrato y relaciones

Exporta `IconName` y por defecto `Icon({name})`. `keyof typeof paths` restringe nombres a las claves del catálogo.

## Catálogo de trazos

[Fuente, líneas 1–24](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/components/Icon.tsx#L1-L24)

```tsx
const paths = {
  undo: 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',
  redo: 'm15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10h3',
  select: 'M4 3l14 9-7 1-3 7z',
  delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  neutral: 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  point: 'm12 2 10 10-10 10L2 12z M10 16V8h3a2 2 0 0 1 0 4h-3',
  geometry: 'M12 3l9 16H3z',
  distance: 'M3 8h18v8H3zM7 8v4m5-4v3m5-3v4',
  vector: 'M4 20 20 4m-8 0h8v8',
  tag: 'M3 4h8l10 10-7 7L3 10zM7 8h.01',
  x: 'M3 12h18m-5-5 5 5-5 5',
  y: 'M12 21V3m-5 5 5-5 5 5',
  axes: 'M4 3v17h17M8 4h12v12M8 8h12M12 4v12M16 4v12M8 12h12',
  angle: 'M20 18H4L16 5m-5 13a7 7 0 0 0-2-5',
  magnitude: 'M5 3v18m14-18v18M8 15l8-6m-4 0h4v4',
  directions: 'M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
  position: 'M12 2v4m0 12v4M2 12h4m12 0h4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  charge: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 12h8m-4-4v8',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  moon: 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z',
};
```

Las cadenas son comandos SVG para componentes de interfaz. El catálogo cubre acciones, geometría, polaridad, resultados, observación y estilos. El icono punto incluye rombo y P.

## Render con color heredado

[Fuente, líneas 26–35](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/components/Icon.tsx#L26-L35)

```tsx
export type IconName = keyof typeof paths;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
```

`viewBox` crea una rejilla de 24 unidades por lado. CSS controla el tamaño visible. `currentColor` permite heredar contraste. El SVG es decorativo con `aria-hidden` y no toma foco; los controles conservan texto.

## Ejemplo y comprobación

El botón «Deshacer» incluye el trazo `undo`, pero su nombre accesible se obtiene del texto del botón.

## Lecturas relacionadas

- [`src/components/ElementPalette.tsx`](src-components-ElementPalette-tsx.md)
- [`src/components/ResultChip.tsx`](src-components-ResultChip-tsx.md)
- [`src/App.css`](src-App-css.md)

## Integración JSON en main

El catálogo agrega los [trazos SVG Guardar y Abrir](../../src/components/Icon.tsx#L2-L3) para la [barra de archivos](src-components-ExperimentFiles-tsx.md).
