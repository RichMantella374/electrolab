import { useState } from 'react';
import ForceResults from './components/ForceResults';
import SimulationCanvas from './components/SimulationCanvas';
import type { Charge } from './types/Charge';
import { calculateForces } from './physics/coulomb';
import './App.css';

type InteractionMode = 'select' | 'place';

const initialCharges: Charge[] = [
  { id: 1, x: -3, y: 1, q: 2 },
  { id: 2, x: 3, y: 1, q: -3 },
  { id: 3, x: 0, y: -2, q: 1 },
];

function App() {
  const [charges, setCharges] = useState<Charge[]>(initialCharges);
  const [sign, setSign] = useState<1 | -1>(1);
  const [mode, setMode] = useState<InteractionMode>('select');
  const [selectedId, setSelectedId] = useState<number | null>(initialCharges[0].id);
  // Solo el primer clic sobre una carga en el plano prepara su eliminacion.
  const [armedId, setArmedId] = useState<number | null>(null);
  const [layers, setLayers] = useState({ connections: true, distances: true, labels: true });

  const selected = charges.find(charge => charge.id === selectedId);
  const forceResult = selected && charges.length >= 2
    ? calculateForces(charges, selected.id)
    : null;

  function choosePlacement(nextSign: 1 | -1) {
    setSign(nextSign);
    setMode('place');
    setArmedId(null);
  }

  function chooseSelection() {
    setMode('select');
    setArmedId(null);
  }

  function handleChargeClick(id: number) {
    if (mode === 'place') {
      // Una carga existente no se puede sobrescribir en modo de colocacion.
      setSelectedId(id);
      setMode('select');
      setArmedId(null);
      return;
    }

    if (armedId === id) {
      setCharges(previous => previous.filter(charge => charge.id !== id));
      setSelectedId(null);
      setArmedId(null);
      return;
    }

    setSelectedId(id);
    setArmedId(id);
  }

  function handlePositionClick(x: number, y: number) {
    setArmedId(null);

    if (mode === 'select') {
      setSelectedId(null);
      return;
    }

    setCharges(previous => {
      if (previous.some(charge => charge.x === x && charge.y === y)) return previous;
      const nextId = Math.max(0, ...previous.map(charge => charge.id)) + 1;
      return [...previous, { id: nextId, x, y, q: sign }];
    });
  }

  function selectFromList(id: number) {
    setSelectedId(id);
    setMode('select');
    setArmedId(null);
  }

  function clearPlane() {
    setCharges([]);
    setSelectedId(null);
    setArmedId(null);
    setMode('select');
  }

  function restoreExample() {
    setCharges(initialCharges);
    setSelectedId(initialCharges[0].id);
    setArmedId(null);
    setMode('select');
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>ElectroLab</h1>
          <p>Simulador de electrostática</p>
        </div>
        <div className="toolbar">
          <button type="button" onClick={clearPlane}>Limpiar plano</button>
          <button type="button" onClick={restoreExample}>Restaurar ejemplo</button>
        </div>
      </header>

      <main className="lab-layout">
        <div className="workspace">
          <section aria-labelledby="plane-title">
            <div className="plane-toolbar">
              <h2 id="plane-title">Plano cartesiano</h2>
              <div className="toolbar" aria-label="Herramientas del plano" role="group">
                <button
                  type="button"
                  className="select-mode"
                  aria-pressed={mode === 'select'}
                  onClick={chooseSelection}
                >
                  Seleccionar / eliminar
                </button>
                <button
                  type="button"
                  className="positive"
                  aria-pressed={mode === 'place' && sign === 1}
                  onClick={() => choosePlacement(1)}
                >
                  + Positiva
                </button>
                <button
                  type="button"
                  className="negative"
                  aria-pressed={mode === 'place' && sign === -1}
                  onClick={() => choosePlacement(-1)}
                >
                  − Negativa
                </button>
              </div>
            </div>
            <div className="canvas-frame">
              <SimulationCanvas
                charges={charges}
                selected={selected}
                contributions={forceResult?.contributions}
                layers={layers}
                mode={mode}
                onChargeClick={handleChargeClick}
                onPositionClick={handlePositionClick}
              />
            </div>
            <div className="plane-footer">
              <p>
                {mode === 'select'
                  ? 'Un clic selecciona; otro clic sobre la misma carga la elimina. Arrastra el fondo para desplazarte.'
                  : 'Haz clic en un espacio libre del plano para colocar una carga.'}
              </p>
              <div className="layers" role="group" aria-label="Capas del plano">
                {(Object.entries({ connections: 'Conexiones', distances: 'Distancias', labels: 'Etiquetas' }) as
                  [keyof typeof layers, string][]).map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={layers[key]}
                      onChange={event => {
                        const checked = event.currentTarget.checked;
                        setLayers(previous => ({ ...previous, [key]: checked }));
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </section>

          <section className="charge-panel">
            <h2>Cargas ({charges.length})</h2>
            <ul className="charge-list">
              {charges.map(charge => (
                <li key={charge.id}>
                  <button
                    type="button"
                    className="charge-item"
                    aria-pressed={charge.id === selected?.id}
                    onClick={() => selectFromList(charge.id)}
                  >
                    <strong>q{charge.id}</strong>
                    <span className={charge.q > 0 ? 'positive-value' : 'negative-value'}>
                      {charge.q > 0 ? '+' : ''}{charge.q} µC
                    </span>
                    <span className="charge-position">({charge.x}, {charge.y}) m</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <ForceResults result={forceResult} selected={selected} charges={charges} />
      </main>
    </div>
  );
}

export default App;
