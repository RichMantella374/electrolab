// Las posiciones fisicas se guardan en metros; solo cambia su proyeccion en pixeles.
export type Viewport = {
  scale: number;   // pixeles por metro
  originX: number; // coordenada en pixeles del eje y
  originY: number; // coordenada en pixeles del eje x
};

export type Point2 = { x: number; y: number };

export const DEFAULT_VIEWPORT: Viewport = {
  scale: 50,
  originX: 450,
  originY: 280,
};

export const MIN_SCALE = 25;
export const MAX_SCALE = 200;

export function toCanvasPoint(point: Point2, view: Viewport): Point2 {
  return {
    x: view.originX + point.x * view.scale,
    y: view.originY - point.y * view.scale,
  };
}

export function toWorldPoint(point: Point2, view: Viewport): Point2 {
  return {
    x: (point.x - view.originX) / view.scale,
    y: (view.originY - point.y) / view.scale,
  };
}

// Zoom alrededor del cursor (o del centro con los botones).
// El punto fisico bajo el cursor conserva su posicion en pantalla.
export function zoomViewport(
  view: Viewport,
  anchorX: number,
  anchorY: number,
  factor: number,
): Viewport {
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, view.scale * factor));
  if (scale === view.scale) return view;

  const ratio = scale / view.scale;
  return {
    scale,
    originX: anchorX - (anchorX - view.originX) * ratio,
    originY: anchorY - (anchorY - view.originY) * ratio,
  };
}
