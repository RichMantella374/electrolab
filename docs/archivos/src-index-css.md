# `src/index.css`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/index.css)

Establece colores globales y defaults tipográficos para la página y sus controles.

## Contrato y relaciones

Hoja global cargada por `src/main.tsx`. No hay JS, exportaciones ni estado React. Las propiedades personalizadas se consumen principalmente en App.css.

## Valores globales

[Fuente, líneas 1–18](../../src/index.css#L1-L18)

```css
:root {
  color-scheme: dark;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  --background: #05070b;
  --surface: #111720;
  --border: #293342;
  --text: #eaf2ff;
  --text-muted: #a0adbf;
  --accent: #91d8f7;
  --result: #77edd8;
  --positive: #e53950;
  --negative: #256bff;
  --canvas: #f7fafc;
  --grid: #d9e2ec;
  color: var(--text);
  background: var(--background);
}
```

`:root` define propiedades como `--background` y `--accent`, heredables. `color-scheme: dark` influye en controles nativos. El selector de vista del Canvas cambia su paleta separada y conserva la interfaz exterior oscura.

## Caja y página

[Fuente, líneas 20–28](../../src/index.css#L20-L28)

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}
```

`border-box` incluye padding y bordes en dimensiones declaradas. Se quita el margen del navegador, se declara ancho mínimo de 320 CSS px y altura mínima de una ventana.

## Ejemplo y comprobación

Con ancho de 390 CSS px rigen estas bases y App.css organiza una columna. Por debajo de 320 CSS px el mínimo del body puede requerir desplazamiento.

## Lecturas relacionadas

- [`src/App.css`](src-App-css.md)
- [`src/main.tsx`](src-main-tsx.md)
- [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md)
