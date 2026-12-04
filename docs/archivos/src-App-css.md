# `src/App.css`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/App.css)

Implementa la disposición adaptable, paneles, capas y controles. La física y los textos dibujados en píxeles se manejan en TypeScript.

## Contrato y relaciones

Hoja importada por App. Lee tokens globales, selectores JSX y atributos como `aria-pressed` y `data-cursor`. No exporta módulos ni altera el experimento.

## Contenedor y orden inicial

[Fuente, líneas 1–6](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L1-L6)

```css
.app {
  max-width: 1800px;
  container-type: inline-size;
  margin: auto;
  padding: clamp(14px, 3vw, 44px);
}
```

El contenedor limita el ancho y habilita consultas por tamaño. Los estilos de 8–103 ajustan texto, cabecera, botones y foco; `lab-layout` comienza en una columna con plano, campo y fuerza.

## Área de dibujo

[Fuente, líneas 105–119](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L105-L119)

```css
.canvas-frame {
  border-radius: 13px;
  background: var(--canvas);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.36), 0 0 18px rgba(177, 204, 235, 0.10);
}

.canvas-frame canvas {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 900 / 560;
  border: 0;
  border-radius: inherit;
  cursor: crosshair;
}
```

El Canvas conserva relación 900/560 y ocupa el ancho del marco. Estas dimensiones CSS son distintas del búfer que ajusta TypeScript. Más abajo, las reglas de 284–315 definen zoom, captura y `touch-action` del plano.

## Paneles y rejilla adaptable

[Fuente, líneas 210–279](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L210-L279)

```css
.measurements {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 125px), 1fr));
  gap: 6px;
  margin: 8px 0 0;
}

.measurements > div {
  min-width: 0;
  padding: 5px 7px;
  border: 1px solid #2b3a4c;
  border-radius: 6px;
  background: #182535;
  font-size: 0.75rem;
}

.measurements dt {
  display: flex;
  align-items: baseline;
  gap: 5px;
  color: var(--text-muted);
}

.result-icon {
  color: var(--accent);
}

.measurements dd {
  margin: 1px 0 0;
  font-family: ui-monospace, Consolas, monospace;
  overflow-wrap: anywhere;
}

.measurements .net-force {
  border-color: #397568;
  background: #13332f;
}

.net-force dd {
  color: var(--result);
  font-weight: 700;
}

.results-panel .angle-reference {
  margin-top: 8px;
  font-size: 0.75rem;
}

.workspace { grid-area: plane; min-width: 0; }
.left-stack { grid-area: field; min-width: 0; display: grid; gap: 16px; }
.results-panel:not(.field-results) { grid-area: force; }

@container (min-width: 680px) {
  .lab-layout {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas: 'plane plane' 'field force';
  }
}

@container (min-width: 1290px) {
  .lab-layout {
    grid-template-columns: minmax(240px, 1fr) minmax(720px, 3fr) minmax(240px, 1fr);
    grid-template-areas: 'field plane force';
    gap: 20px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .app button {
    transition: none;
  }
```

Las mediciones usan Grid con mínimo por celda, envoltura de valores y resaltado de fuerza neta. En 258–274 se asignan áreas. Desde 680 px del contenedor aparecen dos paneles bajo el plano; desde 1290 px aparecen campo/cargas, plano y fuerzas en tres columnas, con plano de al menos 720 px. La reducción de movimiento desactiva transiciones de botones. Las clases `charge-panel` y `results-panel` de 142–209 definen cajas, listas y prioridades visuales.

## Controles, leyenda y arrastre

[Fuente, líneas 516–541](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L516-L541)

```css
.canvas-frame {
  position: relative;
}

.canvas-frame canvas[data-cursor='grab'] {
  cursor: grab;
}

.canvas-frame canvas[data-cursor='grabbing'] {
  cursor: grabbing;
}

.app .drag-feedback {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 20px);
  padding: 4px 9px;
  border: 1px solid #935064;
  border-radius: 6px;
  background: #291b27;
  color: #ffd8e1;
  font-size: 0.8rem;
  pointer-events: none;
}
```

Estos selectores colocan feedback de arrastre dentro del marco y alternan cursores según atributos. Las líneas 322–435 definen formularios, foco, errores y estados de capas. Las líneas 436–515 distinguen fondo moderno, geometría, fuerza y campo. El aviso no captura punteros.

## Selector segmentado y foco

[Fuente, líneas 543–588](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L543-L588)

```css
.plane-style {
  padding: 0;
  margin: 0;
  border: 0;
  min-width: 0;
}

.plane-style legend {
  padding: 0;
  margin-bottom: 4px;
  color: var(--text-muted);
  font-size: 0.82rem;
}

.plane-style-options {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface);
}

.plane-style-options::before {
  content: '';
  position: absolute;
  inset: 3px auto 3px 3px;
  width: calc((100% - 6px) / 2);
  border-radius: 6px;
  background: #28506a;
  transition: transform 160ms ease;
}

.plane-style-options[data-second='true']::before { transform: translateX(100%); }

.plane-style-options label { position: relative; cursor: pointer; }
.plane-style-options input { position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; border: 0; opacity: 0; }
.plane-style-options span { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 5px; min-height: 40px; padding: 5px 8px; text-align: center; }
.plane-style-options i { font-style: normal; }
.plane-style-options input:checked + span { color: var(--text); }
.plane-style-options input:focus-visible + span { outline: 2px solid var(--accent); border-radius: 5px; }

@media (prefers-reduced-motion: reduce) {
  .plane-style-options::before { transition: none; }
}
```

El radio se mantiene navegable aunque sea visualmente transparente. La segunda selección desplaza el indicador usando `data-second`. `input:focus-visible + span` muestra foco en la opción visible. El movimiento reducido deshabilita la transición del indicador.

## Iconos, paleta e historial

[Fuente, líneas 607–667](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.css#L607-L667)

```css
.ui-icon {
  width: 19px;
  height: 19px;
  flex: 0 0 auto;
}

.icon-heading,
.result-icon,
.charge-id,
.field-point-button strong {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.icon-heading .ui-icon { width: 21px; height: 21px; }
.result-icon .ui-icon { width: 17px; height: 17px; }
.measurements dt { align-items: center; }
.toolbar button,
.layer-switches button,
.lab-fields button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 38px;
}

.left-stack .charge-panel { min-width: 0; }
.left-stack .lab-fields input { width: 6.25rem; }
.field-point-button[aria-pressed='true'] {
  border-color: #ffd078;
  background: #3b2b18;
}

.element-palette { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px; }
.element-palette button {
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 44px; padding: 4px 9px; border: 1px solid var(--border);
  border-radius: 8px; background: var(--surface); color: var(--text);
  font: inherit; font-size: 0.85rem; cursor: grab; touch-action: none;
}
.element-palette button:hover,
.element-palette button[aria-pressed='true'] { border-color: var(--accent); background: #172b3d; }
.element-palette button:active { cursor: grabbing; }
.palette-symbol {
  display: inline-grid; place-items: center;
  width: 28px; height: 28px; border-radius: 50%; background: #4f6070; color: #fff;
  font-weight: 700;
}
.palette-symbol.positive { background: #bf2640; }
.palette-symbol.negative { background: #1456bd; }
.palette-symbol.point { border-radius: 5px; background: #ffd078; color: #312317; }
.palette-preview {
  position: fixed; z-index: 10; pointer-events: none;
  display: grid; place-items: center; width: 38px; height: 38px;
  transform: translate(-50%, -50%); border: 2px solid transparent; border-radius: 50%; opacity: 0.6;
}
.palette-preview[data-drop='valid'] { opacity: 0.85; border-color: #39cda1; }
.palette-preview[data-drop='invalid'] { border-color: #ff657e; }
.toolbar button:disabled { opacity: 0.45; cursor: default; }
```

Las líneas 607–640 fijan tamaños de SVG y diferencian el punto P activo. El bloque de paleta añade color por elemento y `touch-action: none` para poder arrastrar con el dedo. La vista previa usa posición fija y deja pasar eventos; el borde cambia por estado del destino. Los botones deshabilitados conservan un indicador visual de disponibilidad.

## Ejemplo y comprobación

Al reducir el ancho del contenedor de 1400 a 800 px, el Canvas pasa a ocupar toda la fila y los paneles quedan debajo; las coordenadas lógicas del dibujo permanecen iguales.

## Lecturas relacionadas

- [`src/index.css`](src-index-css.md)
- [`src/App.tsx`](src-App-tsx.md)
- [`src/components/SegmentedControl.tsx`](src-components-SegmentedControl-tsx.md)
- [`src/components/ElementPalette.tsx`](src-components-ElementPalette-tsx.md)

## Integración JSON en main

El [aviso de archivos](../../src/App.css#L690) usa una fila completa en la barra, puede envolver texto largo y emplea el estilo existente para errores.
