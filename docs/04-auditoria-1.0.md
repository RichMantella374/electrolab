# Auditoría de ElectroLab 1.0

Revisión del 4 de diciembre de 2026, sobre `main` local en `29bd569`. La referencia publicada de `origin/main` era `3f56c45`, ancestro de la revisión local. Los cambios de auditoría quedan en el árbol de trabajo.

## Resultados físicos

El motor utiliza k = 8,99 × 10⁹ N·m²/C², posiciones en metros y cargas convertidas de µC a C con el factor 10⁻⁶. Las referencias se calcularon con la distancia y la simetría de cada configuración. El error relativo admitido para valores distintos de cero fue 10⁻¹² para cubrir el redondeo de doble precisión, incluida la evaluación logarítmica en casos extremos. En los valores esperados nulos se exigió cero exacto.

| Caso | Cálculo independiente | Resultado obtenido |
| --- | --- | --- |
| 1 · Atracción sobre q1 | k × (10⁻⁶ C)² / (2 m)² hacia +X | Fx = +0,0022475 N, Fy = 0 N |
| 2 · Fuerza sobre q1 | Dos repulsiones perpendiculares de 0,00899 N, hacia −X y −Y | Fx = Fy = −0,00899 N, magnitud = 0,012713779925734124 N, dirección = −135° |
| 3 · Campo en P1 | Dos aportes de 8990 N/C hacia +X | Ex = 17980 N/C, Ey = 0 N/C |
| 3 · Campo en P2 y P3 | Dos aportes a distancia √2 m con proyección horizontal 1/√2 y componentes Y opuestas | Ex = 6356,889962867061 N/C, Ey = 0 N/C en ambos puntos |

Se verificó F = qE en los tres puntos con una carga de prueba de −1 µC. Las pruebas cubrieron los signos, la superposición, la cancelación, las fuentes neutras, las singularidades, las entradas no finitas y las restricciones de 1D. [Pruebas de referencia](../tests/physicalReference.test.mjs) · [Pruebas de campo](../tests/electricField.test.mjs)

## Defectos reproducidos y corregidos

| Defecto | Corrección |
| --- | --- |
| A 10¹¹⁰ m, dos cargas de 1 µC devolvían fuerza cero aunque el resultado de 8,99 × 10⁻²²³ N es representable. Una carga neutra a 10⁻¹²⁰ m también podía producir un error de rango. | La carga neutra tiene un aporte nulo después de validar la singularidad. El cálculo de fuerza recurre a una expresión equivalente cuando los productos intermedios salen del rango normal. |
| Una fuente de 10³⁰⁸ µC a 10¹⁰⁰ m se rechazaba aunque el campo de 8,99 × 10¹¹¹ N/C es representable. Para una fuente de 10⁻³²⁰ µC a 10⁻¹⁰ m, la conversión prematura redondeaba un campo pequeño a cero. | El campo utiliza la misma evaluación por componente cuando la conversión o los factores intermedios exceden el rango normal. Se mantiene el rechazo de resultados no finitos. |
| Una escena importada con el mayor contador aceptado permitía colocar un elemento y exportar otro archivo que el lector rechazaba. | La colocación comunica el agotamiento antes de cambiar la escena o el historial. El archivo sigue siendo válido al guardarlo. |

## Pruebas automatizadas

La línea base anterior a los cambios pasó 40 pruebas, la compilación y el lint. La ejecución final pasó los tres comandos.

| Comando | Resultado final |
| --- | --- |
| `npm run test` | 47 aprobadas, 0 fallidas |
| `npm run build` | Compilación de TypeScript y producción de Vite correctas |
| `npm run lint` | Sin errores ni advertencias de ESLint |

Las siete pruebas nuevas cubren los casos de referencia, los extremos numéricos y el agotamiento de identificadores. Las pruebas existentes conservan la cobertura de colocación, arrastre, dimensiones, historial, validación, notación científica, etiquetas, HiDPI y persistencia JSON.

## Pruebas en navegador

Se usó Microsoft Edge 158.0.4370.45 en modo headless, con eventos de puntero y teclado, emulación de pantalla y descargas reales.

- Se cargaron los tres casos de referencia y las cuatro configuraciones predefinidas. Coincidieron los resultados de los paneles con la precisión que muestra la interfaz. Se comprobó la proyección a 1D con y sin colisión, y el cálculo después del cambio de dimensión.
- Se comprobaron la colocación por clic, el arrastre desde la paleta, el movimiento de una carga y un punto, la edición por formulario, la eliminación en dos clics y su cancelación. Zoom y desplazamiento cambiaron el plano y conservaron los valores físicos. Deshacer y Rehacer recuperaron la escena, y Ctrl+Z dentro de un editor conservó el comportamiento del campo de texto.
- Se abrió y volvió a guardar JSON con idénticos datos y resultados recalculados. Un archivo válido de exactamente 256 KiB se abrió, y otro de 256 KiB más un byte se rechazó. También se comprobaron el rechazo de sintaxis o versión inválida, la conservación de escena e historial tras un rechazo y la importación repetida sin duplicar acciones.
- Se comprobaron las 24 combinaciones de 1560, 1060 y 390 px, densidades 1× y 2×, modos 1D y 2D y estilos PhET · Claro y Moderno · Oscuro. El búfer correspondió a la densidad y los valores de los paneles ajustaron a su ancho. Se revisaron etiquetas, notación científica para valores pequeños y navegación básica con Tab y flechas.
- Se inspeccionaron dos PNG descargados, incluido el plano claro de 1700 × 1058 px y el oscuro de 900 × 560 px. Se conservaron los temas, los símbolos, las posiciones y las capas visibles del plano, con las etiquetas principales legibles. Los recorridos terminaron sin excepciones de JavaScript.

## Archivos modificados

- [Coulomb](../src/physics/coulomb.ts), [campo eléctrico](../src/physics/electricField.ts) y [evaluación radial](../src/physics/radialComponent.ts) — Conservación de componentes representables en los extremos de doble precisión.
- [Colocación](../src/simulation/placement.ts) — Control de agotamiento de identificadores antes de modificar la escena.
- [Referencias físicas](../tests/physicalReference.test.mjs) y [archivos de experimentos](../tests/experimentFile.test.mjs) — Pruebas de regresión.
- [Índice](00-indice.md), [guía JSON](03-experimentos-json.md), fichas de [Coulomb](archivos/src-physics-coulomb-ts.md), [campo](archivos/src-physics-electricField-ts.md), [colocación](archivos/src-simulation-placement-ts.md) y [pruebas JSON](archivos/tests-experimentFile-test-mjs.md), e informe de auditoría.

## Revisión manual pendiente

- Probar gestos y arrastre en un teléfono físico y hacer un recorrido con lector de pantalla. Se comprobó el teclado básico en Edge y el formato estrecho mediante emulación.
- Cambiar entre monitores de distinta densidad con la ventana al mismo ancho. El cambio aislado de DPR por DevTools no emitió eventos de resolución o redimensionamiento, y el búfer conservó su tamaño anterior hasta que cambió el ancho. La resolución del búfer sí coincidió con el DPR al dimensionar la vista.
- Realizar una comprobación breve de descargas y arrastre en otros navegadores si forman parte del entorno de entrega.

La aplicación está lista como candidata a 1.0. La recomendación para cerrar la entrega estable queda sujeta a la comprobación táctil y al cambio de densidad en equipos físicos.
