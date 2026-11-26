
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { Charge } from './types/Charge';
import './App.css';
import { calculateForces } from './physics/coulomb';

const WIDTH = 900;
const HEIGHT = 560;
const SCALE = 50; // 50 pixeles representan 1 metro

const initialCharges: Charge[] = [
  { id: 1, x: -3, y: 1, q: 2 },
  { id: 2, x: 3, y: 1, q: -3 },
  { id: 3, x: 0, y: -2, q: 1 },
];

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [charges, setCharges] = useState<Charge[]>(initialCharges);
  const [sign, setSign] = useState<1 | -1>(1);

const forceResult = charges.length >= 2
  ? calculateForces(charges, charges[0].id)
  : null;
  // Dibujar el plano y las cargas
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!ctx) return;

    const centerX = WIDTH / 2;
    const centerY = HEIGHT / 2;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Cuadricula
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;

    for (let x = centerX % SCALE; x <= WIDTH; x += SCALE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }

    for (let y = centerY % SCALE; y <= HEIGHT; y += SCALE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    // Ejes X e Y
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(WIDTH, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, HEIGHT);
    ctx.stroke();

    // Numeros de los ejes
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';

    for (let x = -8; x <= 8; x++) {
      if (x !== 0) {
        ctx.fillText(String(x), centerX + x * SCALE, centerY + 18);
      }
    }

    for (let y = -5; y <= 5; y++) {
      if (y !== 0) {
        ctx.fillText(String(y), centerX - 17, centerY - y * SCALE + 4);
      }
    }

    ctx.fillText('x (m)', WIDTH - 28, centerY - 12);
    ctx.fillText('y (m)', centerX + 28, 18);

    // Dibujar cargas
    charges.forEach((charge) => {
      const px = centerX + charge.x * SCALE;
      const py = centerY - charge.y * SCALE;

      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fillStyle = charge.q > 0 ? '#dc3545' : '#2563eb';
      ctx.fill();

      ctx.fillStyle = 'white';
      ctx.font = 'bold 22px Arial';
      ctx.fillText(charge.q > 0 ? '+' : '−', px, py + 7);

      ctx.fillStyle = '#1e293b';
      ctx.font = '13px Arial';
      ctx.fillText(
        `${charge.q > 0 ? '+' : ''}${charge.q} µC`,
        px,
        py - 27
      );
    });
  }, [charges]);

  // Agregar una carga al hacer clic
  function handleCanvasClick(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();

    const px = (event.clientX - rect.left) * WIDTH / rect.width;
    const py = (event.clientY - rect.top) * HEIGHT / rect.height;

    const x = Math.round((px - WIDTH / 2) / SCALE * 2) / 2;
    const y = Math.round((HEIGHT / 2 - py) / SCALE * 2) / 2;

    setCharges((previous) => {
      // No colocar dos cargas en la misma posicion
      if (previous.some(c => c.x === x && c.y === y)) {
        return previous;
      }

      const nextId = Math.max(0, ...previous.map(c => c.id)) + 1;

      return [...previous, { id: nextId, x, y, q: sign }];
    });
  }

  return (
    <main className="app">
      <header>
        <h1>ElectroLab</h1>
        <p>Simulador de cargas eléctricas y campos</p>
      </header>

<section className="panel">
  <h2>Resultados de fuerza eléctrica</h2>

  {forceResult ? (
    <>
      <p>Fuerza sobre q{charges[0].id}</p>

      {forceResult.contributions.map((item) => (
        <p key={item.sourceId}>
          q{item.sourceId}:
          {' '}r = {item.distance.toFixed(3)} m,
          {' '}Fx = {item.force.x.toExponential(3)} N,
          {' '}Fy = {item.force.y.toExponential(3)} N
        </p>
      ))}

      <hr />

      <p>
        Fx total = {forceResult.total.x.toExponential(4)} N
      </p>

      <p>
        Fy total = {forceResult.total.y.toExponential(4)} N
      </p>

      <strong>
        Magnitud de fuerza neta:
        {' '}{forceResult.magnitude.toExponential(4)} N
      </strong>
    </>
  ) : (
    <p>Necesitas al menos dos cargas para calcular las fuerzas.</p>
  )}
</section>

      <section className="toolbar">
        <button
          className={sign === 1 ? 'active positive' : ''}
          onClick={() => setSign(1)}
        >
          + Carga positiva
        </button>

        <button
          className={sign === -1 ? 'active negative' : ''}
          onClick={() => setSign(-1)}
        >
          − Carga negativa
        </button>

        <button onClick={() => setCharges([])}>
          Limpiar plano
        </button>

        <button onClick={() => setCharges(initialCharges)}>
          Restaurar ejemplo
        </button>
      </section>

      <section className="panel">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onClick={handleCanvasClick}
        />
        <p>Haz clic en el plano para agregar una carga.</p>
      </section>

      <section className="panel">
        <h2>Cargas del sistema ({charges.length})</h2>

        <div className="charge-list">
          {charges.map((charge) => (
            <div className="charge-item" key={charge.id}>
              <strong>q{charge.id}</strong>
              <span>
                {charge.q > 0 ? '+' : ''}{charge.q} µC
              </span>
              <span>({charge.x}, {charge.y}) m</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
