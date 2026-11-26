
import { useState } from 'react';
import ForceResults from './components/ForceResults';
import SimulationCanvas from './components/SimulationCanvas';
import type { Charge } from './types/Charge';
import './App.css';
import { calculateForces } from './physics/coulomb';

const initialCharges: Charge[] = [
  { id: 1, x: -3, y: 1, q: 2 },
  { id: 2, x: 3, y: 1, q: -3 },
  { id: 3, x: 0, y: -2, q: 1 },
];

function App() {
  const [charges, setCharges] = useState<Charge[]>(initialCharges);
  const [sign, setSign] = useState<1 | -1>(1);

  const forceResult = charges.length >= 2
    ? calculateForces(charges, charges[0].id)
    : null;

  function addChargeAt(x: number, y: number) {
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
    <div className="app">
      <header className="app-header">
        <div>
          <h1>ElectroLab</h1>
          <p>Simulador de cargas eléctricas y campos</p>
        </div>
        <div className="toolbar">
          <button type="button" onClick={() => setCharges([])}>Limpiar plano</button>
          <button type="button" onClick={() => setCharges(initialCharges)}>Restaurar ejemplo</button>
        </div>
      </header>

      <main className="lab-layout">
        <section className="panel charge-panel">
          <h2>Cargas</h2>
          <div className="toolbar charge-tools">
            <button type="button" className="positive" aria-pressed={sign === 1} onClick={() => setSign(1)}>
              + Carga positiva
            </button>
            <button type="button" className="negative" aria-pressed={sign === -1} onClick={() => setSign(-1)}>
              − Carga negativa
            </button>
          </div>
          <h3>Cargas del sistema ({charges.length})</h3>
          <ul className="charge-list">
            {charges.map((charge) => (
              <li className="charge-item" key={charge.id}>
                <strong>q{charge.id}</strong>
                <span className={charge.q > 0 ? 'positive-value' : 'negative-value'}>
                  {charge.q > 0 ? '+' : ''}{charge.q} µC
                </span>
                <span className="charge-position">({charge.x}, {charge.y}) m</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel simulation-panel">
          <h2>Plano cartesiano</h2>
          <div className="canvas-frame">
            <SimulationCanvas charges={charges} onPositionClick={addChargeAt} />
          </div>
          <p>Haz clic en el plano para agregar una carga.</p>
        </section>

        <ForceResults result={forceResult} targetId={charges[0]?.id} />
      </main>
    </div>
  );
}

export default App;
