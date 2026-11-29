import type { Configuration } from '../geometry/presets';
import type { Scene } from './moveElement';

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
