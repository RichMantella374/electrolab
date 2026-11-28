import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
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

const WIDTH = 900;
const HEIGHT = 560;

type SimulationCanvasProps = {
  charges: readonly Charge[];
  selected: Charge | undefined;
  edges: readonly GeometryEdge[];
  dimension: Dimension;
  style: PlaneStyle;
  forceResult: ReturnType<typeof calculateForces> | null;
  layers: GeometryLayers & { labels: boolean; magnitudes: boolean; angles: boolean; vectors: boolean };
  mode: 'select' | 'place' | 'measure';
  measurements: readonly FieldMeasurement[];
  selectedPointId: number | null;
  fieldLayers: FieldLayers;
  onPointClick: (id: number) => void;
  onChargeClick: (id: number) => void;
  onPositionClick: (x: number, y: number) => void;
};

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

export default function SimulationCanvas({
  charges, selected, edges, dimension, style, forceResult, layers, mode, onChargeClick, onPositionClick,
  measurements, selectedPointId, fieldLayers, onPointClick,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClickRef = useRef(false);
  const [view, setView] = useState<Viewport>(DEFAULT_VIEWPORT);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const palette = planePalettes[style];
    drawAxes(ctx, WIDTH, HEIGHT, view, dimension, palette);
    const toCanvas = (charge: Charge) => toCanvasPoint(charge, view);
    const segments = geometrySegments(charges, selected, edges, layers).map(segment => ({
      ...segment,
      start: toCanvas(segment.start),
      end: toCanvas(segment.end),
    }));

    drawConnections(ctx, segments, palette);
    if (layers.angles) drawVertexAngles(ctx, vertexAngles(charges, edges), view, palette);
    if (selected && forceResult && layers.vectors) {
      drawForceVectors(ctx, toCanvas(selected), forceResult, palette);
    }
    if (layers.distances) drawDistanceLabels(ctx, segments, palette);
    drawFieldMeasurements(ctx, measurements, selectedPointId, fieldLayers, point => toCanvasPoint(point, view), palette);
    drawCharges(ctx, charges, toCanvas, palette, { selectedId: selected?.id, style, ...layers });
  }, [charges, selected, edges, dimension, style, forceResult, layers, view, measurements, selectedPointId, fieldLayers]);

  // Usamos un listener no pasivo para impedir que la rueda desplace la pagina.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const rect = canvas!.getBoundingClientRect();
      const x = (event.clientX - rect.left) * WIDTH / rect.width;
      const y = (event.clientY - rect.top) * HEIGHT / rect.height;
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      setView(previous => zoomViewport(previous, x, y, factor));
    }

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  function canvasPoint(event: MouseEvent<HTMLCanvasElement> | PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * WIDTH / rect.width,
      y: (event.clientY - rect.top) * HEIGHT / rect.height,
    };
  }

  function hitCharge(x: number, y: number) {
    // Recorrido inverso: si se superponen visualmente, prevalece la ultima carga.
    return [...charges].reverse().find(charge => {
      const point = toCanvasPoint(charge, view);
      return Math.hypot(x - point.x, y - point.y) <= CHARGE_HIT_RADIUS;
    });
  }

  function hitMeasurement(x: number, y: number) {
    return [...measurements].reverse().find(({ point }) => {
      const marker = toCanvasPoint(point, view);
      return Math.hypot(x - marker.x, y - marker.y) <= MEASUREMENT_HIT_RADIUS;
    });
  }

  function handleClick(event: MouseEvent<HTMLCanvasElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const point = canvasPoint(event);
    if (mode === 'measure') {
      const measurement = hitMeasurement(point.x, point.y);
      if (measurement) {
        onPointClick(measurement.point.id);
        return;
      }
    }
    const hit = mode === 'measure' ? undefined : hitCharge(point.x, point.y);
    if (hit) {
      onChargeClick(hit.id);
      return;
    }

    const world = toWorldPoint(point, view);
    const x = Math.round(world.x * 2) / 2;
    const y = dimension === '1D' ? 0 : Math.round(world.y * 2) / 2;

    // Al colocar, impedir cargos en coordenadas ocupadas antes de llamar al padre.
    if (mode === 'place' && charges.some(charge => charge.x === x && charge.y === y)) return;
    onPositionClick(x, y);
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || mode === 'place') return;
    const point = canvasPoint(event);
    if (mode === 'measure' ? hitMeasurement(point.x, point.y) : hitCharge(point.x, point.y)) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: point.x,
      startY: point.y,
      originX: view.originX,
      originY: view.originY,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const point = canvasPoint(event);
    const dx = point.x - drag.startX;
    const dy = point.y - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    setView(previous => ({
      ...previous,
      originX: drag.originX + dx,
      originY: drag.originY + dy,
    }));
  }

  function handlePointerUp(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (drag.moved) suppressClickRef.current = true;
    dragRef.current = null;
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
    canvas.toBlob(blob => {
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
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </>
  );
}
