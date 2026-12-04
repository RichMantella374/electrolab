import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, Ref } from 'react';
import { backgroundDragViewport, beginPointerDrag, elementDragPosition, updatePointerDrag } from '../canvas/pointerDrag';
import type { PointerDrag } from '../canvas/pointerDrag';
import type { MovableElement } from '../simulation/moveElement';
import type { Vector2 } from '../types/vectors';
import { drawAxes } from '../canvas/drawAxes';
import { CHARGE_HIT_RADIUS, drawCharges } from '../canvas/drawCharges';
import { drawForceVectors } from '../canvas/drawForceVectors';
import { drawFieldMeasurements, MEASUREMENT_HIT_RADIUS } from '../canvas/drawFieldMeasurements';
import type { FieldLayers, FieldMeasurement } from '../types/MeasurementPoint';
import { planePalettes } from '../canvas/planePalette';
import type { PlaneStyle } from '../canvas/planePalette';
import type { calculateForces } from '../physics/coulomb';
import { drawConnections, drawDistanceLabels } from '../canvas/drawConnections';
import {
  DEFAULT_VIEWPORT, toCanvasPoint, toWorldPoint, zoomViewport,
} from '../canvas/viewport';
import type { Viewport } from '../canvas/viewport';
import { drawVertexAngles } from '../canvas/drawVertexAngles';
import { geometrySegments, vertexAngles } from '../geometry/segments';
import type { GeometryLayers } from '../geometry/segments';
import type { Dimension, GeometryEdge } from '../geometry/presets';
import type { Charge } from '../types/Charge';

import { canvasResolution, clientToPlane, containsClientPoint, PLANE_WIDTH as WIDTH, PLANE_HEIGHT as HEIGHT } from '../canvas/canvasResolution';
import { createCanvasLabels } from '../canvas/canvasLabels';

export type PlaneHandle = { positionAt: (client: Vector2) => Vector2 | null };

type SimulationCanvasProps = {
  charges: readonly Charge[];
  selected: Charge | undefined;
  edges: readonly GeometryEdge[];
  dimension: Dimension;
  style: PlaneStyle;
  forceResult: ReturnType<typeof calculateForces> | null;
  layers: GeometryLayers & { labels: boolean; magnitudes: boolean; angles: boolean; vectors: boolean };
  measurements: readonly FieldMeasurement[];
  selectedPointId: number | null;
  fieldLayers: FieldLayers;
  onElementClick: (element: MovableElement) => void;
  onPositionClick: (x: number, y: number) => void;
  ref?: Ref<PlaneHandle>;
  onDragStart: (element?: MovableElement) => void;
  onDragEnd?: (cancelled: boolean) => void;
  onElementMove: (element: MovableElement, position: Vector2) => void;
  dragError: string | null;
};

type ActiveDrag = MovableElement | { kind: 'background' };

export default function SimulationCanvas({
  charges, selected, edges, dimension, style, forceResult, layers, onPositionClick,
  measurements, selectedPointId, fieldLayers, onElementClick, onDragStart, onElementMove, dragError, onDragEnd, ref,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<PointerDrag | null>(null);
  const frameRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState<ActiveDrag | null>(null);
  const [hovering, setHovering] = useState(false);
  const [view, setView] = useState<Viewport>(DEFAULT_VIEWPORT);
  const [display, setDisplay] = useState({ width: WIDTH, height: HEIGHT, density: 1 });
  const rejected = dragging?.kind !== 'background' && dragging !== null && dragError !== null;

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let densityQuery: MediaQueryList | undefined;

    function measure() {
      const rect = canvas!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const density = window.devicePixelRatio || 1;
      setDisplay(previous => previous.width === rect.width && previous.height === rect.height && previous.density === density
        ? previous : { width: rect.width, height: rect.height, density });
    }

    function trackDensity() {
      densityQuery?.removeEventListener('change', trackDensity);
      densityQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      densityQuery.addEventListener('change', trackDensity);
      measure();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    trackDensity();
    return () => {
      observer.disconnect();
      densityQuery?.removeEventListener('change', trackDensity);
    };
  }, []);

  const drawScene = useCallback((canvas: HTMLCanvasElement, width: number, height: number) => {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
    const palette = planePalettes[style];
    const annotations = createCanvasLabels(ctx, palette, Math.min(1.95, Math.max(1, 650 / display.width)));
    drawAxes(ctx, WIDTH, HEIGHT, view, dimension, palette, annotations);
    const toCanvas = (charge: Charge) => toCanvasPoint(charge, view);
    const segments = geometrySegments(charges, selected, edges, layers).map(segment => ({
      ...segment,
      start: toCanvas(segment.start),
      end: toCanvas(segment.end),
    }));

    drawConnections(ctx, segments, palette);
    if (layers.angles) drawVertexAngles(vertexAngles(charges, edges), view, annotations);
    if (selected && forceResult && layers.vectors) {
      drawForceVectors(ctx, toCanvas(selected), forceResult, palette, annotations);
    }
    if (layers.distances) drawDistanceLabels(segments, annotations, selected && toCanvas(selected));
    drawFieldMeasurements(ctx, measurements, selectedPointId, fieldLayers, point => toCanvasPoint(point, view), palette,
      annotations, display.width / WIDTH, dragging?.kind === 'point' ? dragging.id : undefined, rejected);
    drawCharges(ctx, charges, toCanvas, palette, annotations, {
      selectedId: selected?.id, style, ...layers,
      draggingId: dragging?.kind === 'charge' ? dragging.id : undefined, rejected,
    });
    annotations.paint();
  }, [charges, selected, edges, dimension, style, forceResult, layers, view, measurements, selectedPointId, fieldLayers, dragging, rejected, display.width]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const buffer = canvasResolution(display.width, display.height, display.density);
    drawScene(canvas, buffer.width, buffer.height);
  }, [display, drawScene]);

  // Usamos un listener no pasivo para impedir que la rueda desplace la pagina.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      if (dragRef.current) return;
      const { x, y } = clientToPlane(event.clientX, event.clientY, canvas!.getBoundingClientRect());
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      setView(previous => zoomViewport(previous, x, y, factor));
    }

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  function placementPosition(pixel: Vector2, viewport: Viewport) {
    const world = toWorldPoint(pixel, viewport);
    return { x: Math.round(world.x * 2) / 2, y: dimension === '1D' ? 0 : Math.round(world.y * 2) / 2 };
  }

  useImperativeHandle(ref, () => ({
    positionAt(client) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || !containsClientPoint(client.x, client.y, rect)) return null;
      return placementPosition(clientToPlane(client.x, client.y, rect), view);
    },
  }));

  function pointerSample(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      client: { x: event.clientX, y: event.clientY },
      canvas: clientToPlane(event.clientX, event.clientY, rect),
    };
  }

  function hitElement(pixel: Vector2) {
    let best: (MovableElement & { position: Vector2 }) | undefined;
    let nearest = Infinity;

    function consider(kind: MovableElement['kind'], item: Vector2 & { id: number }, radius: number) {
      const center = toCanvasPoint(item, view);
      const distance = Math.hypot(pixel.x - center.x, pixel.y - center.y);
      if (distance <= radius && distance <= nearest) {
        best = { kind, id: item.id, position: item };
        nearest = distance;
      }
    }

    for (const { point } of measurements) consider('point', point, MEASUREMENT_HIT_RADIUS);
    for (const charge of charges) consider('charge', charge, CHARGE_HIT_RADIUS);
    return best;
  }

  function handleCanvasPress(drag: PointerDrag) {
    if (drag.target) {
      const { kind, id } = drag.target;
      onElementClick({ kind, id });
      return;
    }
    const { x, y } = placementPosition(drag.latest.canvas, drag.view);
    onPositionClick(x, y);
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || dragRef.current) return;
    const sample = pointerSample(event);
    dragRef.current = beginPointerDrag(event.pointerId, sample, view, hitElement(sample.canvas));
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trackDrag(drag: PointerDrag, sample: ReturnType<typeof pointerSample>) {
    const wasMoving = drag.moved;
    if (!updatePointerDrag(drag, sample)) return false;
    if (!wasMoving) {
      setDragging(drag.target ?? { kind: 'background' });
      onDragStart(drag.target);
    }
    return true;
  }

  function applyDrag(drag: PointerDrag) {
    if (drag.target) onElementMove(drag.target, elementDragPosition(drag));
    else setView(backgroundDragViewport(drag));
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) {
      setHovering(Boolean(hitElement(pointerSample(event).canvas)));
      return;
    }
    if (drag.pointerId !== event.pointerId || !trackDrag(drag, pointerSample(event))) return;

    if (frameRef.current === null) {
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        if (dragRef.current === drag) applyDrag(drag);
      });
    }
  }

  function finishPointer(event: PointerEvent<HTMLCanvasElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (!cancelled) {
      if (trackDrag(drag, pointerSample(event))) applyDrag(drag);
      else handleCanvasPress(drag);
    }
    if (drag.moved && drag.target) onDragEnd?.(cancelled);
    dragRef.current = null;
    setDragging(null);
    setHovering(!cancelled && Boolean(drag.target));
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
  function changeZoom(factor: number) {
    setView(previous => zoomViewport(previous, WIDTH / 2, HEIGHT / 2, factor));
  }

  function savePng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = document.createElement('canvas');
    const width = Math.max(WIDTH, canvas.width);
    drawScene(image, width, Math.round(width * HEIGHT / WIDTH));
    image.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'electrolab-plano.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return (
    <>
      <div className="canvas-actions" role="group" aria-label="Vista y captura del plano">
        <button type="button" onClick={() => changeZoom(1.25)} aria-label="Acercar plano">+</button>
        <button type="button" onClick={() => changeZoom(1 / 1.25)} aria-label="Alejar plano">−</button>
        <button type="button" onClick={() => setView(DEFAULT_VIEWPORT)}>Restablecer zoom</button>
        <span className="zoom-readout">{Math.round(view.scale / DEFAULT_VIEWPORT.scale * 100)}%</span>
        <button type="button" onClick={savePng}>Guardar PNG</button>
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        aria-label="Plano interactivo de cargas y puntos de medición"
        data-cursor={dragging ? 'grabbing' : hovering ? 'grab' : undefined}
        onPointerLeave={() => setHovering(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={event => finishPointer(event, false)}
        onPointerCancel={event => finishPointer(event, true)}
        onLostPointerCapture={event => finishPointer(event, true)}
      />
      {rejected && <p className="drag-feedback" role="status">{dragError}</p>}
    </>
  );
}
