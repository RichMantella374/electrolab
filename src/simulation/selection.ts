import type { MovableElement } from './moveElement';

export type InteractionMode = 'select' | 'place' | 'measure';

export function elementClick(mode: InteractionMode, armed: MovableElement | null, target: MovableElement) {
  const remove = mode === 'select' && armed?.kind === target.kind && armed.id === target.id;
  return { remove, armed: mode === 'select' && !remove ? target : null };
}
