# `src/simulation/selection.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/simulation/selection.ts)

Decide si un clic sobre un elemento del plano prepara o ejecuta su eliminación.

## Contrato y relaciones

Exporta `InteractionMode` y `elementClick(mode, armed, target)`. Retorna `{remove, armed}`. App aplica la decisión y conserva las selecciones de carga y punto por separado.

**Importaciones y cargas directas** · [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md).

## Identidad de un clic

[Fuente, líneas 3–8](../../src/simulation/selection.ts#L3-L8)

```ts
export type InteractionMode = 'select' | 'place' | 'measure';

export function elementClick(mode: InteractionMode, armed: MovableElement | null, target: MovableElement) {
  const remove = mode === 'select' && armed?.kind === target.kind && armed.id === target.id;
  return { remove, armed: mode === 'select' && !remove ? target : null };
}
```

La línea 6 exige modo `select`, clase e ID iguales. `?.` protege el acceso cuando no hay eliminación pendiente y `&&` evita evaluar el resto de la condición si falla. En la línea 7 queda pendiente el destino del primer clic. Un clic en `place` o `measure` devuelve `armed: null`.

## Ejemplo y comprobación

Si el elemento pendiente es q1 y el siguiente clic es P1, no se borra q1 ni P1. En selección se prepara P1 para el siguiente clic. App cancela la preparación al cambiar herramienta, arrastrar o seleccionar desde una lista.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md)
- [`tests/selection.test.mjs`](tests-selection-test-mjs.md)
