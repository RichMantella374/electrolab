import type { Vector2 } from '../types/vectors';

export const PLANE_WIDTH = 900;
export const PLANE_HEIGHT = 560;

export function canvasResolution(width: number, height: number, devicePixelRatio: number) {
  const density = Math.min(devicePixelRatio || 1, 2, 2400 / Math.max(width, height, 1));
  return {
    width: Math.max(1, Math.round(width * density)),
    height: Math.max(1, Math.round(height * density)),
  };
}

export function clientToPlane(x: number, y: number, rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>): Vector2 {
  return {
    x: (x - rect.left) * PLANE_WIDTH / rect.width,
    y: (y - rect.top) * PLANE_HEIGHT / rect.height,
  };
}

export function containsClientPoint(x: number, y: number, rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>) {
  return x >= rect.left && x < rect.left + rect.width && y >= rect.top && y < rect.top + rect.height;
}
