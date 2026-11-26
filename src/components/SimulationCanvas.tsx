import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { drawAxes } from '../canvas/drawAxes';
import { drawCharges } from '../canvas/drawCharges';
import { drawConnections, drawDistanceLabels } from '../canvas/drawConnections';
import type { ForceContribution } from '../physics/coulomb';
import type { Charge } from '../types/Charge';

const WIDTH = 900;
const HEIGHT = 560;
const SCALE = 50; // 50 pixeles representan 1 metro
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;

function toCanvas({ x, y }: Charge) {
  return { x: CENTER_X + x * SCALE, y: CENTER_Y - y * SCALE };
}

type SimulationCanvasProps = {
  charges: readonly Charge[];
  selected: Charge | undefined;
  contributions: readonly ForceContribution[] | undefined;
  layers: { connections: boolean; distances: boolean; labels: boolean };
  onPositionClick: (x: number, y: number) => void;
};

export default function SimulationCanvas({
  charges, selected, contributions, layers, onPositionClick,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    drawAxes(ctx, WIDTH, HEIGHT, SCALE);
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
  }, [charges, selected, contributions, layers]);

  function handleClick(event: MouseEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) * WIDTH / rect.width;
    const py = (event.clientY - rect.top) * HEIGHT / rect.height;
    const x = Math.round((px - CENTER_X) / SCALE * 2) / 2;
    const y = Math.round((CENTER_Y - py) / SCALE * 2) / 2;

    onPositionClick(x, y);
  }

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      onClick={handleClick}
    />
  );
}
