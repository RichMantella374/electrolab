# `tests/experimentFile.test.mjs`

[Índice](../00-indice.md) · [Código fuente](../../tests/experimentFile.test.mjs)

La batería carga los módulos reales de TypeScript a través de Vite al ejecutar `npm test`. Comprueba exportación e importación en 1D y 2D, seleccionando cargas y puntos con sus identificadores, conservando geometría y comparando los resultados físicos recalculados.

También cubre errores de sintaxis, esquema, versión, rango, colisiones, referencias, contadores y límites del archivo. Las pruebas de historial verifican Deshacer, Rehacer y la conservación de la rama de Rehacer al abrir datos idénticos.

La regresión del contador agotado comprueba ambos tipos de elemento. La colocación devuelve un error, conserva el historial y permite guardar y abrir la misma escena.

[Formato JSON](../03-experimentos-json.md) · [Módulo](src-simulation-experimentFile-ts.md)
