# `src/components/ExperimentFiles.tsx`

[Índice](../00-indice.md) · [Formato y uso](../03-experimentos-json.md) · [Código fuente](../../src/components/ExperimentFiles.tsx)

La barra de archivos recibe el experimento vigente, el estado del arrastre y el callback de apertura de App.

- [Guardar](../../src/components/ExperimentFiles.tsx#L26) serializa el experimento, prepara un `Blob` de tipo `application/json` y activa una descarga. La URL local se revoca después.
- [Abrir](../../src/components/ExperimentFiles.tsx#L42) usa un selector de archivos nativo, comprueba el tamaño antes de leer y restablece el input para que se pueda abrir de nuevo el mismo archivo. El ref del callback se actualiza para aplicar el resultado al estado vigente después de una lectura asíncrona.
- [Controles y avisos](../../src/components/ExperimentFiles.tsx#L64) usan iconos decorativos, nombres visibles y roles de estado y alerta. El botón de apertura se desactiva mientras se lee un archivo.

[App](src-App-tsx.md) · [Validación del archivo](src-simulation-experimentFile-ts.md)
