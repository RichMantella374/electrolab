import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { drawAxes } from '../canvas/drawAxes';
import { drawCharges } from '../canvas/drawCharges';
import type { Charge } from '../types/Charge';

const WIDTH = 900;
const HEIGHT = 560;
const SCALE = 50; // 50 pixeles representan 1 metro
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;

type SimulationCanvasProps = {
  charges: readonly Charge[];
  onPositionClick: (x: number, y: number) => void;
};

export default function SimulationCanvas({ charges, onPositionClick }: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    drawAxes(ctx, WIDTH, HEIGHT, SCALE);
    drawCharges(ctx, charges, CENTER_X, CENTER_Y, SCALE);
  }, [charges]);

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
