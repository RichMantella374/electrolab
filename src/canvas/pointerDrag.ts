import type { MovableElement } from '../simulation/moveElement';
import type { Vector2 } from '../types/vectors';
import { toCanvasPoint, toWorldPoint } from './viewport';
import type { Viewport } from './viewport';

type Target = MovableElement & { position: Vector2 };

type PointerSample = {
  client: Vector2;
  canvas: Vector2;
};

export type PointerDrag = {
  pointerId: number;
  start: PointerSample;
  latest: PointerSample;
  view: Viewport;
  target: Target | undefined;
  offset: Vector2;
  moved: boolean;
};

export function beginPointerDrag(pointerId: number, sample: PointerSample, view: Viewport, target?: Target): PointerDrag {
  const center = target ? toCanvasPoint(target.position, view) : sample.canvas;
  return {
    pointerId, start: sample, latest: sample, view, target,
    offset: { x: sample.canvas.x - center.x, y: sample.canvas.y - center.y },
    moved: false,
  };
}

export function updatePointerDrag(drag: PointerDrag, sample: PointerSample) {
  drag.latest = sample;
  if (!drag.moved) {
    drag.moved = Math.hypot(sample.client.x - drag.start.client.x, sample.client.y - drag.start.client.y) >= 5;
  }
  return drag.moved;
}

export function elementDragPosition(drag: PointerDrag) {
  return toWorldPoint({
    x: drag.latest.canvas.x - drag.offset.x,
    y: drag.latest.canvas.y - drag.offset.y,
  }, drag.view);
}

export function backgroundDragViewport(drag: PointerDrag): Viewport {
  return {
    ...drag.view,
    originX: drag.view.originX + drag.latest.canvas.x - drag.start.canvas.x,
    originY: drag.view.originY + drag.latest.canvas.y - drag.start.canvas.y,
  };
}
