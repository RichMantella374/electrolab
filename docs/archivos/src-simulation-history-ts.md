# `src/simulation/history.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/simulation/history.ts)

Agrupa los cambios del experimento en instantáneas y separa las muestras de arrastre de las acciones que se pueden deshacer.

## Contrato y relaciones

Exporta `Experiment`, `History`, `createHistory`, `commitExperiment`, `beginDrag`, `endDrag`, `travelHistory` y `historyShortcut`. Las funciones construyen estados nuevos y confían en que los llamadores actualicen cargas, puntos y aristas sin mutar instantáneas anteriores.

**Importaciones y cargas directas** · [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md).

## Instantáneas y operaciones normales

[Fuente, líneas 4–32](../../src/simulation/history.ts#L4-L32)

```ts
export type Experiment = Scene & Pick<Configuration, 'dimension' | 'edges'> & {
  nextChargeId: number;
  nextPointId: number;
  selectedId: number | null;
  selectedPointId: number | null;
};

export type History = {
  past: Experiment[];
  present: Experiment;
  future: Experiment[];
  dragBase: Experiment | null;
};

const LIMIT = 100;

export function createHistory(initial: Experiment): History {
  return { past: [], present: initial, future: [], dragBase: null };
}

function record(history: History, before: Experiment, present: Experiment): History {
  return { past: [...history.past, before].slice(-LIMIT), present, future: [], dragBase: null };
}

export function commitExperiment(history: History, update: (state: Experiment) => Experiment): History {
  if (history.dragBase) return history;
  const present = update(history.present);
  return present === history.present ? history : record(history, history.present, present);
}
```

`Experiment` combina `Scene` con dimensión, aristas, contadores y selecciones. `Pick` conserva solo dos propiedades de `Configuration`. La línea 18 fija 100 acciones pasadas. `record` agrega el estado anterior, elimina las entradas más antiguas y vacía el futuro. `commitExperiment` ignora cambios durante una transacción de arrastre y evita guardar cuando el callback devuelve la misma referencia. No usa una comparación profunda para las acciones normales.

## Transacción de arrastre

[Fuente, líneas 34–50](../../src/simulation/history.ts#L34-L50)

```ts
export function beginDrag(history: History): History {
  return history.dragBase ? history : { ...history, dragBase: history.present };
}

export function endDrag(history: History, cancelled: boolean): History {
  const { dragBase, present } = history;
  if (!dragBase) return history;
  if (cancelled) return { ...history, present: dragBase, dragBase: null };

  const previous = [...dragBase.charges, ...dragBase.points];
  const changed = [...present.charges, ...present.points].some((item, index) => {
    const original = previous[index];
    return item.x !== original.x || item.y !== original.y;
  });
  const settled = present.dragError ? { ...present, dragError: null } : present;
  return changed ? record(history, dragBase, settled) : { ...history, present: settled, dragBase: null };
}
```

- 34–36. `beginDrag` conserva la referencia inicial en `dragBase` y mantiene una base ya abierta.
- 39–41. Sin arrastre activo se devuelve el historial tal como estaba. Cancelar recupera `dragBase` sin insertar una acción.
- 43–47. Se comparan X e Y de las cargas y puntos por orden. Durante una transacción se mueven posiciones y se conserva la composición de la escena.
- 48–49. Se despeja el aviso. Un movimiento efectivo registra la base una sola vez; volver a las coordenadas iniciales no crea entrada.

## Viaje entre estados

[Fuente, líneas 52–62](../../src/simulation/history.ts#L52-L62)

```ts
export function travelHistory(history: History, direction: 'undo' | 'redo'): History {
  if (history.dragBase) return history;
  if (direction === 'undo') {
    const present = history.past.at(-1);
    if (!present) return history;
    return { ...history, present, past: history.past.slice(0, -1), future: [history.present, ...history.future] };
  }
  const [present, ...future] = history.future;
  if (!present) return history;
  return { ...history, present, past: [...history.past, history.present].slice(-LIMIT), future };
}
```

Deshacer toma la última entrada del pasado con `.at(-1)` y coloca el presente al principio del futuro. Rehacer toma la primera entrada del futuro con destructuración y la convierte en presente. El tope también se respeta al rehacer. Las acciones se ignoran si el arrastre sigue abierto o no existe estado en esa dirección.

## Selección del atajo

[Fuente, líneas 64–73](../../src/simulation/history.ts#L64-L73)

```ts
export function historyShortcut(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'target' | 'isComposing'>) {
  if (!event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return null;
  const target = event.target;
  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement &&
    (target.isContentEditable || target.closest('input:not([type=radio]):not([type=checkbox]), textarea, select, [role=textbox]'))) return null;
  const key = event.key.toLowerCase();
  if (key === 'z') return event.shiftKey ? 'redo' : 'undo';
  if (key === 'y' && !event.shiftKey) return 'redo';
  return null;
}
```

Las líneas 65–68 descartan combinaciones ajenas, composición de texto y focos de edición. `typeof HTMLElement` permite evaluar el módulo en entornos sin DOM. Las líneas 69–72 reconocen Ctrl+Z, Ctrl+Mayús+Z y Ctrl+Y. App escucha el evento, verifica `defaultPrevented` y solo entonces evita la acción nativa.

## Ejemplo y comprobación

Arrastra q1 de (0, 0) a (3, 2) m. Durante el gesto se ve el presente provisional. Tras soltar, un único Deshacer vuelve a (0, 0). Si luego se crea un punto, se descarta la rama anterior de Rehacer.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md)
- [`tests/history.test.mjs`](tests-history-test-mjs.md)
