import { useState } from 'react';
import ChargeEditor from './components/ChargeEditor';
import ConfigurationSelector from './components/ConfigurationSelector';
import type { Configuration, Dimension, GeometryEdge } from './geometry/presets';
import type { PlaneStyle } from './canvas/planePalette';
import { chargeAppearance } from './types/chargeAppearance';
import { hasPosition, validateConfiguration } from './validation/charges';
import ForceResults from './components/ForceResults';
import SimulationCanvas from './components/SimulationCanvas';
import type { Charge } from './types/Charge';
import { calculateForces } from './physics/coulomb';
import './App.css';

type InteractionMode = 'select' | 'place';
type GeometryMode = 'layers' | 'selection';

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
  const [dimension, setDimension] = useState<Dimension>('2D');
  const [style, setStyle] = useState<PlaneStyle>('phet');
  const [geometryVisible, setGeometryVisible] = useState(true);
  const [geometryMode, setGeometryMode] = useState<GeometryMode>('layers');
  const [edges, setEdges] = useState<GeometryEdge[]>([]);
  const [planeError, setPlaneError] = useState<string | null>(null);
  const [layers, setLayers] = useState({
    connections: true, sides: true, diagonals: true, angles: false, distances: true, vectors: true, labels: true, magnitudes: true,
  });

  const visibleLayers = {
    ...layers,
    magnitudes: layers.labels && layers.magnitudes,
    connections: geometryVisible && (geometryMode === 'selection' || layers.connections),
    sides: geometryVisible && geometryMode === 'layers' && layers.sides,
    diagonals: geometryVisible && geometryMode === 'layers' && layers.diagonals,
    angles: geometryVisible && geometryMode === 'layers' && layers.angles,
  };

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
      setEdges(previous => previous.filter(edge => edge.from !== id && edge.to !== id));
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

    const positionY = dimension === '1D' ? 0 : y;
    if (hasPosition(charges, x, positionY)) return;
    const nextId = Math.max(0, ...charges.map(charge => charge.id)) + 1;
    const next = [...charges, { id: nextId, x, y: positionY, q: sign }];
    const error = validateConfiguration(next);
    setPlaneError(error);
    if (!error) setCharges(next);
  }

  function selectFromList(id: number) {
    setSelectedId(id);
    setMode('select');
    setArmedId(null);
  }

  function clearPlane() {
    setCharges([]);
    setEdges([]);
    setPlaneError(null);
    setSelectedId(null);
    setArmedId(null);
    setMode('select');
  }

  function loadConfiguration(configuration: Configuration) {
    const error = validateConfiguration(configuration.charges);
    if (error) return error;

    setCharges(configuration.charges);
    setDimension(configuration.dimension);
    setEdges(configuration.edges);
    setSelectedId(configuration.charges[0]?.id ?? null);
    setArmedId(null);
    setMode('select');
    setPlaneError(null);
    return null;
  }

  function restoreExample() {
    loadConfiguration({ charges: initialCharges, dimension: '2D', edges: [] });
  }

  function changeDimension(next: Dimension) {
    if (next === dimension) return;
    if (next === '1D' && charges.some(charge => charge.y !== 0)) {
      const projected = charges.map(charge => ({ ...charge, y: 0 }));
      const error = validateConfiguration(projected);
      if (error) {
        setPlaneError(`No se pudo pasar a 1D. ${error}`);
        return;
      }
      const message = edges.length
        ? 'Pasar a 1D moverá las cargas al eje X y quitará los lados y diagonales. ¿Continuar?'
        : 'Pasar a 1D moverá las cargas al eje X (y = 0). ¿Continuar?';
      if (!window.confirm(message)) return;
      setCharges(projected);
      setEdges([]);
    }

    setDimension(next);
    setArmedId(null);
    setPlaneError(null);
  }

  function editCharge(updated: Charge) {
    const next = charges.map(charge => charge.id === updated.id ? updated : charge);
    const error = validateConfiguration(next);
    if (error) return error;
    setCharges(next);
    setArmedId(null);
    setPlaneError(null);
    return null;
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
          <div className="lab-fields view-settings">
            <label>Dimensiones
              <select value={dimension} onChange={event => changeDimension(event.target.value as Dimension)}>
                <option value="1D">1D · Eje X</option>
                <option value="2D">2D · Plano XY</option>
              </select>
            </label>
            <label>Estilo del plano
              <select value={style} onChange={event => setStyle(event.target.value as PlaneStyle)}>
                <option value="phet">PhET · Claro</option>
                <option value="modern">Moderno · Oscuro</option>
              </select>
            </label>
            <label>Geometría
              <select value={geometryMode} onChange={event => setGeometryMode(event.target.value as GeometryMode)}>
                <option value="layers">Según las capas</option>
                <option value="selection">Solo selección</option>
              </select>
            </label>
          </div>
          {planeError && <p className="form-error" role="alert">{planeError}</p>}
          <section aria-labelledby="plane-title">
            <div className="plane-toolbar">
              <h2 id="plane-title">{dimension === '1D' ? 'Eje X' : 'Plano cartesiano'}</h2>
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
            <div className="layer-switches" role="group" aria-label="Controles rápidos del plano">
              <button type="button" aria-pressed={geometryVisible} onClick={() => setGeometryVisible(value => !value)}>
                Geometría
              </button>
              {([
                ['distances', 'Distancias'],
                ['vectors', 'Vectores de fuerza'],
                ['labels', 'Etiquetas'],
              ] as const).map(([key, text]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={layers[key]}
                  onClick={() => setLayers(previous => ({ ...previous, [key]: !previous[key] }))}
                >
                  {text}
                </button>
              ))}
            </div>
            <div className="canvas-frame" data-plane-style={style}>
              <SimulationCanvas
                charges={charges}
                selected={selected}
                edges={edges}
                dimension={dimension}
                style={style}
                forceResult={forceResult}
                layers={visibleLayers}
                mode={mode}
                onChargeClick={handleChargeClick}
                onPositionClick={handlePositionClick}
              />
            </div>
            <div className="plane-footer">
              <p>
                {mode === 'select'
                  ? 'Un clic selecciona; otro clic sobre la misma carga la elimina. Arrastra el fondo para desplazarte.'
                  : dimension === '1D'
                    ? 'Haz clic en el plano para colocar la carga sobre el eje X.'
                    : 'Haz clic en un espacio libre del plano para colocar una carga.'}
              </p>
              <div className="layers" role="group" aria-label="Capas del plano">
                {(Object.entries({ connections: 'Desde la selección', sides: 'Lados', diagonals: 'Diagonales', angles: 'Ángulos', magnitudes: 'Magnitudes' }) as
                  [keyof typeof layers, string][]).map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={visibleLayers[key]}
                      disabled={key === 'magnitudes' ? !layers.labels : !geometryVisible || geometryMode !== 'layers'}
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
            <ul className="plane-legend" aria-label="Leyenda del plano">
              <li><i className="legend-dot positive-dot" aria-hidden="true" /> Positiva</li>
              <li><i className="legend-dot negative-dot" aria-hidden="true" /> Negativa</li>
              {geometryVisible && <li><i className="legend-line" aria-hidden="true" /> Geometría</li>}
              {layers.vectors && (
                <>
                  <li><i className="legend-arrow" aria-hidden="true">→</i> Fuerza individual</li>
                  <li><i className="legend-arrow net-arrow" aria-hidden="true">⟶</i> Fuerza neta</li>
                </>
              )}
            </ul>
            {layers.vectors && <p className="geometry-note">Las flechas comparten una escala visual. Los valores en newtons se muestran en Resultados.</p>}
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
                    <strong className="charge-id" style={{ borderColor: chargeAppearance(charge).accent }}>q{charge.id}</strong>
                    <span className={charge.q > 0 ? 'positive-value' : charge.q < 0 ? 'negative-value' : 'charge-position-value'}>
                      {charge.q > 0 ? '+' : ''}{charge.q} µC{charge.q === 0 && ' · Neutra'}
                    </span>
                    <span className="charge-position">
                      {dimension === '1D' ? <>x = {charge.x}</> : <>({charge.x}, {charge.y})</>} m
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          {selected && (
            <ChargeEditor
              key={JSON.stringify([dimension, selected])}
              charge={selected}
              dimension={dimension}
              onSave={editCharge}
            />
          )}
          <ConfigurationSelector onLoad={loadConfiguration} />
        </div>

        <ForceResults result={forceResult} selected={selected} charges={charges} dimension={dimension} />
      </main>
    </div>
  );
}

export default App;
