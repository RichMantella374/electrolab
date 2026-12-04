# ElectroLab · Índice técnico

Documentación de la rama `feature/seleccion-captura-zoom` en la revisión `01589ca`. Incluye 53 fichas individuales y un recorrido por la física, la interfaz y las pruebas.

## Cómo navegar

Empieza por la [arquitectura](01-arquitectura.md) para seguir una interacción de principio a fin, o por la [guía de estudio](02-guia-de-estudio.md) para avanzar con ejercicios. Cada ficha enlaza el archivo original, los bloques citados y sus módulos relacionados. Los números corresponden a la revisión indicada.

## Guardado y apertura de experimentos en main

- [Formato JSON y uso](03-experimentos-json.md)
- [Controles de archivo](archivos/src-components-ExperimentFiles-tsx.md)
- [Esquema, validación e importación](archivos/src-simulation-experimentFile-ts.md)
- [Pruebas de archivos JSON](archivos/tests-experimentFile-test-mjs.md)

## Preparación de la versión 1.0

- [Informe de auditoría y pruebas finales](04-auditoria-1.0.md)

## Diagramas

- [Arranque, estado y resultados](diagramas/flujo-general.md)
- [Coordenadas, clic y arrastre](diagramas/coordenadas-interaccion.md)
- [Historial y transacción de arrastre](diagramas/historial.md)

## Arranque y configuración

- [`.gitignore`](archivos/gitignore.md)
- [`eslint.config.js`](archivos/eslint-config-js.md)
- [`index.html`](archivos/index-html.md)
- [`package.json`](archivos/package-json.md)
- [`tsconfig.app.json`](archivos/tsconfig-app-json.md)
- [`tsconfig.json`](archivos/tsconfig-json.md)
- [`tsconfig.node.json`](archivos/tsconfig-node-json.md)
- [`vite.config.ts`](archivos/vite-config-ts.md)

## Hoja de estilo y raíz React

- [`src/App.css`](archivos/src-App-css.md)
- [`src/App.tsx`](archivos/src-App-tsx.md)
- [`src/index.css`](archivos/src-index-css.md)
- [`src/main.tsx`](archivos/src-main-tsx.md)

## Componentes de interfaz

- [`src/components/ChargeEditor.tsx`](archivos/src-components-ChargeEditor-tsx.md)
- [`src/components/ConfigurationSelector.tsx`](archivos/src-components-ConfigurationSelector-tsx.md)
- [`src/components/ElementPalette.tsx`](archivos/src-components-ElementPalette-tsx.md)
- [`src/components/FieldResults.tsx`](archivos/src-components-FieldResults-tsx.md)
- [`src/components/ForceResults.tsx`](archivos/src-components-ForceResults-tsx.md)
- [`src/components/Icon.tsx`](archivos/src-components-Icon-tsx.md)
- [`src/components/MeasurementEditor.tsx`](archivos/src-components-MeasurementEditor-tsx.md)
- [`src/components/ResultChip.tsx`](archivos/src-components-ResultChip-tsx.md)
- [`src/components/SegmentedControl.tsx`](archivos/src-components-SegmentedControl-tsx.md)
- [`src/components/SimulationCanvas.tsx`](archivos/src-components-SimulationCanvas-tsx.md)

## Física

- [`src/physics/coulomb.ts`](archivos/src-physics-coulomb-ts.md)
- [`src/physics/electricField.ts`](archivos/src-physics-electricField-ts.md)

## Tipos y apariencia

- [`src/types/Charge.ts`](archivos/src-types-Charge-ts.md)
- [`src/types/MeasurementPoint.ts`](archivos/src-types-MeasurementPoint-ts.md)
- [`src/types/chargeAppearance.ts`](archivos/src-types-chargeAppearance-ts.md)
- [`src/types/vectors.ts`](archivos/src-types-vectors-ts.md)

## Geometría

- [`src/geometry/presets.ts`](archivos/src-geometry-presets-ts.md)
- [`src/geometry/segments.ts`](archivos/src-geometry-segments-ts.md)

## Validación

- [`src/validation/charges.ts`](archivos/src-validation-charges-ts.md)
- [`src/validation/measurements.ts`](archivos/src-validation-measurements-ts.md)

## Estado, interacción e historial

- [`src/simulation/history.ts`](archivos/src-simulation-history-ts.md)
- [`src/simulation/moveElement.ts`](archivos/src-simulation-moveElement-ts.md)
- [`src/simulation/placement.ts`](archivos/src-simulation-placement-ts.md)
- [`src/simulation/selection.ts`](archivos/src-simulation-selection-ts.md)

## Canvas, cámara y dibujo

- [`src/canvas/canvasLabels.ts`](archivos/src-canvas-canvasLabels-ts.md)
- [`src/canvas/canvasResolution.ts`](archivos/src-canvas-canvasResolution-ts.md)
- [`src/canvas/drawAxes.ts`](archivos/src-canvas-drawAxes-ts.md)
- [`src/canvas/drawCharges.ts`](archivos/src-canvas-drawCharges-ts.md)
- [`src/canvas/drawConnections.ts`](archivos/src-canvas-drawConnections-ts.md)
- [`src/canvas/drawFieldMeasurements.ts`](archivos/src-canvas-drawFieldMeasurements-ts.md)
- [`src/canvas/drawForceVectors.ts`](archivos/src-canvas-drawForceVectors-ts.md)
- [`src/canvas/drawVertexAngles.ts`](archivos/src-canvas-drawVertexAngles-ts.md)
- [`src/canvas/planePalette.ts`](archivos/src-canvas-planePalette-ts.md)
- [`src/canvas/pointerDrag.ts`](archivos/src-canvas-pointerDrag-ts.md)
- [`src/canvas/viewport.ts`](archivos/src-canvas-viewport-ts.md)

## Pruebas

- [`tests/canvasResolution.test.mjs`](archivos/tests-canvasResolution-test-mjs.md)
- [`tests/electricField.test.mjs`](archivos/tests-electricField-test-mjs.md)
- [`tests/history.test.mjs`](archivos/tests-history-test-mjs.md)
- [`tests/pointerDrag.test.mjs`](archivos/tests-pointerDrag-test-mjs.md)
- [`tests/selection.test.mjs`](archivos/tests-selection-test-mjs.md)

## Recurso público activo

- [`public/favicon.svg`](archivos/public-favicon-svg.md)

## Alcance del inventario

El inventario de la revisión histórica incluye todos los módulos TypeScript y TSX de `src/`, las dos hojas CSS, los cinco archivos de pruebas, la configuración raíz, el HTML y el favicon activo. `package-lock.json`, `node_modules/` y `dist/` son artefactos generados y quedan fuera. `README.md` conserva instrucciones de la plantilla y `changes.txt` es un registro de cambios. `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` y `public/icons.svg` están versionados y carecen de uso en la interfaz actual. El catálogo SVG que sí usa la interfaz vive en [Icon.tsx](archivos/src-components-Icon-tsx.md).
