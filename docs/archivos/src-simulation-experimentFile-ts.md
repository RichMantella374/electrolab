# `src/simulation/experimentFile.ts`

[Índice](../00-indice.md) · [Formato y uso](../03-experimentos-json.md) · [Código fuente](../../src/simulation/experimentFile.ts)

El módulo define la frontera entre un archivo JSON local y el estado del experimento.

- [`serializeExperiment`](../../src/simulation/experimentFile.ts#L43) proyecta solo los campos del esquema v1, limita el tamaño y devuelve el texto o un error. La proyección coloca los campos en un orden fijo y excluye datos derivados o transitorios.
- [`parseExperiment`](../../src/simulation/experimentFile.ts#L150) lee JSON como datos desconocidos. Recupera objetos y campos explícitos, aplica límites y valida las estructuras. Reutiliza `validateConfiguration` y `validateMeasurements` antes de entregar un experimento con `dragError: null`.
- [`importExperiment`](../../src/simulation/experimentFile.ts#L167) compara las representaciones canónicas y reutiliza `commitExperiment` para crear una sola entrada cuando los datos son distintos. Un archivo idéntico conserva la rama de Rehacer.

[Historial](src-simulation-history-ts.md) · [Controles](src-components-ExperimentFiles-tsx.md) · [Pruebas](tests-experimentFile-test-mjs.md)
