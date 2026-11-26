import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { drawAxes } from '../canvas/drawAxes';
import { drawCharges } from '../canvas/drawCharges';
import { drawConnections, drawDistanceLabels } from '../canvas/drawConnections';
import {
  DEFAULT_VIEWPORT, toCanvasPoint, toWorldPoint, zoomViewport,
} from '../canvas/viewport';
import type { Viewport } from '../canvas/viewport';
import type { ForceContribution } from '../physics/coulomb';
import type { Charge } from '../types/Charge';

const WIDTH = 900;
const HEIGHT = 560;
const CHARGE_HIT_RADIUS = 23;

type SimulationCanvasProps = {
  charges: readonly Charge[];
  selected: Charge | undefined;
  contributions: readonly ForceContribution[] | undefined;
  layers: { connections: boolean; distances: boolean; labels: boolean };
  mode: 'select' | 'place';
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
  charges, selected, contributions, layers, mode, onChargeClick, onPositionClick,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const suppressClickRef = useRef(false);
  const [view, setView] = useState<Viewport>(DEFAULT_VIEWPORT);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    drawAxes(ctx, WIDTH, HEIGHT, view);
    const toCanvas = (charge: Charge) => toCanvasPoint(charge, view);
    if (selected && contributions && (layers.connections || layers.distances)) {
      const start = toCanvas(selected);
      const distances = new Map(contributions.map(({ sourceId, distance }) => [sourceId, distance]));
      const connections = charges.flatMap(charge => {
        const distance = distances.get(charge.id);
        return distance === undefined ? [] : [{ end: toCanvas(charge), distance }];
      });

      if (layers.connections) drawConnections(ctx, start, connections);
      if (layers.distances) drawDistanceLabels(ctx, start, connections);
    }
    drawCharges(ctx, charges, toCanvas, selected?.id, layers.labels);
  }, [charges, selected, contributions, layers, view]);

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

  function handleClick(event: MouseEvent<HTMLCanvasElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const point = canvasPoint(event);
    const hit = hitCharge(point.x, point.y);
    if (hit) {
      onChargeClick(hit.id);
      return;
    }

    const world = toWorldPoint(point, view);
    const x = Math.round(world.x * 2) / 2;
    const y = Math.round(world.y * 2) / 2;

    // Al colocar, impedir cargos en coordenadas ocupadas antes de llamar al padre.
    if (mode === 'place' && charges.some(charge => charge.x === x && charge.y === y)) return;
    onPositionClick(x, y);
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || mode !== 'select') return;
    const point = canvasPoint(event);
    if (hitCharge(point.x, point.y)) return; // Clic sobre carga: seleccionar/eliminar, no mover plano.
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
        aria-label="Plano cartesiano interactivo de cargas"
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </>
  );
}
