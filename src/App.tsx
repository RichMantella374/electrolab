import ExperimentFiles from './components/ExperimentFiles';
import { importExperiment } from './simulation/experimentFile';
import Icon from './components/Icon';
import SegmentedControl from './components/SegmentedControl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ElementPalette from './components/ElementPalette';
import { beginDrag, commitExperiment, createHistory, endDrag, historyShortcut, travelHistory } from './simulation/history';
import type { Experiment } from './simulation/history';
import { placeElement } from './simulation/placement';
import type { PaletteElement } from './simulation/placement';
import type { PlaneHandle } from './components/SimulationCanvas';
import { elementClick } from './simulation/selection';
import type { InteractionMode } from './simulation/selection';
import { moveElement } from './simulation/moveElement';
import type { MovableElement } from './simulation/moveElement';
import { formatCharge, formatLength } from './presentation/numberFormat';
import FieldResults from './components/FieldResults';
import MeasurementEditor from './components/MeasurementEditor';
import { calculateElectricField } from './physics/electricField';
import { validateMeasurement, validateMeasurements } from './validation/measurements';
import type { FieldLayers } from './types/MeasurementPoint';
import type { Vector2 } from './types/vectors';
import ChargeEditor from './components/ChargeEditor';
import ConfigurationSelector from './components/ConfigurationSelector';
import type { Configuration, Dimension } from './geometry/presets';
import type { PlaneStyle } from './canvas/planePalette';
import { chargeAppearance } from './types/chargeAppearance';
import { validateConfiguration } from './validation/charges';
import ForceResults from './components/ForceResults';
import SimulationCanvas from './components/SimulationCanvas';
import type { Charge } from './types/Charge';
import { calculateForces } from './physics/coulomb';
import './App.css';

type GeometryMode = 'layers' | 'selection';

const initialCharges: Charge[] = [
  { id: 1, x: -3, y: 1, q: 2 },
  { id: 2, x: 3, y: 1, q: -3 },
  { id: 3, x: 0, y: -2, q: 1 },
];

function App() {
  const [history, setHistory] = useState(() => createHistory({
    charges: initialCharges, points: [], dragError: null, dimension: '2D', edges: [],
    nextChargeId: 4, nextPointId: 1, selectedId: initialCharges[0].id, selectedPointId: null,
  }));
  const scene = history.present;
  const { charges, points, dragError, dimension, edges, selectedId, selectedPointId, nextPointId } = scene;
  const planeRef = useRef<PlaneHandle>(null);
  const [sign, setSign] = useState<-1 | 0 | 1>(1);
  const [mode, setMode] = useState<InteractionMode>('select');
  // Solo un clic en el plano, en modo selección, prepara la eliminación.
  const [armedElement, setArmedElement] = useState<MovableElement | null>(null);
  const [style, setStyle] = useState<PlaneStyle>('phet');
  const [geometryVisible, setGeometryVisible] = useState(true);
  const [geometryMode, setGeometryMode] = useState<GeometryMode>('layers');
  const [planeError, setPlaneError] = useState<string | null>(null);
  const [fieldLayers, setFieldLayers] = useState<FieldLayers>({ individual: false, total: true, labels: true });
  const [layers, setLayers] = useState({
    connections: true, sides: true, diagonals: true, angles: false, distances: true, vectors: true, labels: true, magnitudes: true,
  });

  const visibleLayers = useMemo(() => ({
    ...layers,
    magnitudes: layers.labels && layers.magnitudes,
    connections: geometryVisible && (geometryMode === 'selection' || layers.connections),
    sides: geometryVisible && geometryMode === 'layers' && layers.sides,
    diagonals: geometryVisible && geometryMode === 'layers' && layers.diagonals,
    angles: geometryVisible && geometryMode === 'layers' && layers.angles,
  }), [layers, geometryMode, geometryVisible]);

  const selected = charges.find(charge => charge.id === selectedId);
  const forceResult = useMemo(() => selected && charges.length >= 2
    ? calculateForces(charges, selected.id)
    : null, [charges, selected]);

  const measurements = useMemo(() =>
    points.map(point => ({ point, result: calculateElectricField(charges, point) })), [charges, points]);
  const selectedPoint = points.find(point => point.id === selectedPointId);

  function commit(update: (state: Experiment) => Experiment) {
    setHistory(previous => commitExperiment(previous, update));
  }

  function updateSelection(update: Partial<Pick<Experiment, 'selectedId' | 'selectedPointId'>>) {
    setHistory(previous => ({ ...previous, present: { ...previous.present, ...update } }));
  }

  const historyAction = useCallback((direction: 'undo' | 'redo') => {
    setHistory(previous => travelHistory(previous, direction));
    setArmedElement(null);
    setPlaneError(null);
  }, []);

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const action = historyShortcut(event);
      if (!action || event.defaultPrevented) return;
      event.preventDefault();
      historyAction(action);
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [historyAction]);

  function selectPoint(id: number) {
    updateSelection({ selectedPointId: id });
    setMode('measure');
    setArmedElement(null);
    setPlaneError(null);
  }

  function savePoint(position: Vector2, id?: number) {
    if (id === undefined) return createPlacement('point', position);
    const point = { ...position, y: dimension === '1D' ? 0 : position.y, id };
    const error = validateMeasurement(point, charges);
    if (error) return error;
    if (points.some(other => other.id !== id && other.x === point.x && other.y === point.y)) {
      return 'Ya existe un punto de medición en esas coordenadas.';
    }

    commit(state => {
      const previous = state.points.find(item => item.id === id);
      if (!previous || (previous.x === point.x && previous.y === point.y)) return state;
      return { ...state, points: state.points.map(other => other.id === id ? point : other), selectedPointId: id };
    });
    selectPoint(point.id);
    return null;
  }

  function deletePoint(id: number) {
    commit(state => ({ ...state, points: state.points.filter(point => point.id !== id), selectedPointId: null }));
    setArmedElement(null);
    setPlaneError(null);
  }

  function startDrag(element?: MovableElement) {
    setArmedElement(null);
    setPlaneError(null);
    if (!element) return;
    setHistory(previous => {
      const started = beginDrag(previous);
      return {
        ...started,
        present: {
          ...started.present, dragError: null,
          ...(element.kind === 'charge' ? { selectedId: element.id } : { selectedPointId: element.id }),
        },
      };
    });
  }

  function dragElement(element: MovableElement, position: Vector2) {
    setHistory(previous => previous.dragBase ? {
      ...previous,
      present: { ...previous.present, ...moveElement(previous.present, element, position, previous.present.dimension) },
    } : previous);
  }

  function finishDrag(cancelled: boolean) {
    setHistory(previous => endDrag(previous, cancelled));
  }

  function createPlacement(element: PaletteElement, position: Vector2) {
    const result = placeElement(scene, element, position);
    if (!result.state) return result.error;
    commit(state => placeElement(state, element, position).state ?? state);
    setArmedElement(null);
    if (element === 'point') setMode('measure');
    return null;
  }

  function chooseTool(element: PaletteElement) {
    if (element === 'point') setMode('measure');
    else {
      setSign(element);
      setMode('place');
    }
    setArmedElement(null);
    setPlaneError(null);
  }

  function checkPaletteDrop(element: PaletteElement, client: Vector2) {
    const position = planeRef.current?.positionAt(client);
    if (!position) return 'outside';
    return placeElement(scene, element, position).state ? 'valid' : 'invalid';
  }

  function dropFromPalette(element: PaletteElement, client: Vector2) {
    const position = planeRef.current?.positionAt(client);
    if (position) setPlaneError(createPlacement(element, position));
  }
  function chooseSelection() {
    setMode('select');
    setArmedElement(null);
  }

  function handleElementClick(target: MovableElement) {
    const click = elementClick(mode, armedElement, target);
    setArmedElement(click.armed);
    setPlaneError(null);

    if (target.kind === 'point') {
      if (click.remove) deletePoint(target.id);
      else if (mode === 'place') selectPoint(target.id);
      else updateSelection({ selectedPointId: target.id });
      return;
    }

    if (mode === 'measure') {
      setPlaneError('El punto coincide con una carga fuente.');
      return;
    }

    if (click.remove) {
      commit(state => ({
        ...state,
        charges: state.charges.filter(charge => charge.id !== target.id),
        edges: state.edges.filter(edge => edge.from !== target.id && edge.to !== target.id),
        selectedId: null,
      }));
    } else {
      updateSelection({ selectedId: target.id });
      if (mode === 'place') setMode('select');
    }
  }
  function handlePositionClick(x: number, y: number) {
    setArmedElement(null);
    if (mode === 'measure') {
      setPlaneError(savePoint({ x, y }));
      return;
    }

    if (mode === 'select') {
      updateSelection({ selectedId: null, selectedPointId: null });
      return;
    }

    setPlaneError(createPlacement(sign, { x, y }));
  }

  function selectFromList(id: number) {
    updateSelection({ selectedId: id });
    setMode('select');
    setArmedElement(null);
  }

  function clearPlane() {
    commit(state => state.charges.length || state.points.length || state.edges.length ? {
      ...state, charges: [], points: [], edges: [], selectedId: null, selectedPointId: null, dragError: null,
    } : state);
    setPlaneError(null);
    setArmedElement(null);
    setMode('select');
  }

  function loadConfiguration(configuration: Configuration) {
    const projectedPoints = configuration.dimension === '1D'
      ? points.map(point => ({ ...point, y: 0 }))
      : points;
    const error = validateConfiguration(configuration.charges) ?? validateMeasurements(projectedPoints, configuration.charges);
    if (error) return error;

    if (configuration.dimension === '1D' && points.some(point => point.y !== 0) &&
      !window.confirm('Esta configuración moverá los puntos de medición al eje X. ¿Continuar?')) return null;

    commit(state => ({
      ...state, ...configuration, points: projectedPoints,
      selectedId: configuration.charges[0]?.id ?? null, dragError: null,
      nextChargeId: Math.max(state.nextChargeId, 1 + Math.max(0, ...configuration.charges.map(charge => charge.id))),
    }));
    setArmedElement(null);
    setMode('select');
    setPlaneError(null);
    return null;
  }

  function openExperiment(experiment: Experiment) {
    if (history.dragBase) {
      return { kind: 'error' as const, text: 'Termina el arrastre y vuelve a abrir el archivo.' };
    }
    if (importExperiment(history, experiment) === history) {
      return { kind: 'status' as const, text: 'El archivo coincide con el experimento actual.' };
    }
    setHistory(previous => importExperiment(previous, experiment));
    setArmedElement(null);
    setPlaneError(null);
    setMode('select');
    return { kind: 'status' as const, text: 'Experimento abierto.' };
  }

  function restoreExample() {
    setPlaneError(loadConfiguration({ charges: initialCharges, dimension: '2D', edges: [] }));
  }

  function changeDimension(next: Dimension) {
    if (next === dimension) return;
    if (next === '1D' && (charges.some(charge => charge.y !== 0) || points.some(point => point.y !== 0))) {
      const projected = charges.map(charge => ({ ...charge, y: 0 }));
      const projectedPoints = points.map(point => ({ ...point, y: 0 }));
      const error = validateConfiguration(projected) ?? validateMeasurements(projectedPoints, projected);
      if (error) {
        setPlaneError(`No se pudo pasar a 1D. ${error}`);
        return;
      }
      const message = edges.length
        ? 'Pasar a 1D moverá las cargas y los puntos de medición al eje X y quitará los lados y diagonales. ¿Continuar?'
        : 'Pasar a 1D moverá las cargas y los puntos de medición al eje X (y = 0). ¿Continuar?';
      if (!window.confirm(message)) return;
      commit(state => ({ ...state, charges: projected, points: projectedPoints, edges: [], dimension: next }));
    } else {
      commit(state => ({ ...state, dimension: next }));
    }
    setArmedElement(null);
    setPlaneError(null);
  }

  function editCharge(updated: Charge) {
    const next = charges.map(charge => charge.id === updated.id ? updated : charge);
    const error = validateConfiguration(next) ?? validateMeasurements(points, next);
    if (error) return error;
    commit(state => {
      const previous = state.charges.find(charge => charge.id === updated.id);
      return !previous || (previous.x === updated.x && previous.y === updated.y && previous.q === updated.q)
        ? state : { ...state, charges: next };
    });
    setArmedElement(null);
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
          <button type="button" disabled={!history.past.length || Boolean(history.dragBase)} title="Deshacer (Ctrl + Z)"
            onClick={() => historyAction('undo')}><Icon name="undo" /> Deshacer</button>
          <button type="button" disabled={!history.future.length || Boolean(history.dragBase)} title="Rehacer (Ctrl + Y)"
            onClick={() => historyAction('redo')}><Icon name="redo" /> Rehacer</button>
          <button type="button" onClick={clearPlane}>Limpiar plano</button>
          <button type="button" onClick={restoreExample}>Restaurar ejemplo</button>
          <ExperimentFiles experiment={scene} disabled={Boolean(history.dragBase)} onOpen={openExperiment} />
        </div>
      </header>

      <main className="lab-layout">
        <div className="workspace">
          <div className="lab-fields view-settings">
            <SegmentedControl<Dimension> name="dimension" label="Dimensiones" value={dimension} onChange={changeDimension}
              options={[
                { value: '1D', label: '1D · Eje X', icon: 'x' },
                { value: '2D', label: '2D · Plano XY', icon: 'axes' },
              ]} />
            <SegmentedControl<PlaneStyle> name="plane-style" label="Estilo del plano" value={style} onChange={setStyle}
              options={[
                { value: 'phet', label: 'PhET · Claro', icon: 'sun' },
                { value: 'modern', label: 'Moderno · Oscuro', icon: 'moon' },
              ]} />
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
                  <Icon name="select" /><Icon name="delete" /> Seleccionar / eliminar
                </button>
              </div>
            </div>
            <ElementPalette active={mode === 'measure' ? 'point' : mode === 'place' ? sign : null}
              onChoose={chooseTool} checkDrop={checkPaletteDrop} onDrop={dropFromPalette} />
            <div className="layer-switches" role="group" aria-label="Controles rápidos del plano">
              <button type="button" aria-pressed={geometryVisible} onClick={() => setGeometryVisible(value => !value)}>
                <Icon name="geometry" /> Geometría
              </button>
              {([
                ['distances', 'Distancias', 'distance'],
                ['vectors', 'Vectores de fuerza', 'vector'],
                ['labels', 'Etiquetas', 'tag'],
              ] as const).map(([key, text, icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={layers[key]}
                  onClick={() => setLayers(previous => ({ ...previous, [key]: !previous[key] }))}
                >
                  <Icon name={icon} /> {text}
                </button>
              ))}
            </div>
            <div className="canvas-frame" data-plane-style={style}>
              <SimulationCanvas
                ref={planeRef}
                charges={charges}
                selected={selected}
                edges={edges}
                dimension={dimension}
                style={style}
                forceResult={forceResult}
                measurements={measurements}
                selectedPointId={selectedPointId}
                fieldLayers={fieldLayers}
                onElementClick={handleElementClick}
                onDragStart={startDrag}
                onDragEnd={finishDrag}
                onElementMove={dragElement}
                dragError={dragError}
                layers={visibleLayers}
                onPositionClick={handlePositionClick}
              />
            </div>
            <div className="plane-footer">
              <p>
                {mode === 'select'
                  ? 'Un clic selecciona una carga o un punto P. Otro clic sobre el mismo elemento lo elimina.'
                  : mode === 'measure'
                    ? 'Haz clic para agregar o seleccionar un punto de medición.'
                    : dimension === '1D'
                    ? 'Haz clic en el plano para colocar la carga sobre el eje X.'
                    : 'Haz clic en un espacio libre del plano para colocar una carga.'}
                {' '}Arrastra una carga o un punto para moverlo, o arrastra el fondo para desplazar el plano.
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
            {(mode === 'measure' || points.length > 0) && (
              <div className="layer-switches field-switches" role="group" aria-label="Capas de campo eléctrico">
                {([
                  ['individual', 'Campos individuales', 'vector'],
                  ['total', 'Campo total', 'magnitude'],
                  ['labels', 'Etiquetas de puntos', 'tag'],
                ] as const).map(([key, label, icon]) => (
                  <button key={key} type="button" aria-pressed={fieldLayers[key]}
                    onClick={() => setFieldLayers(previous => ({ ...previous, [key]: !previous[key] }))}>
                    <Icon name={icon} /> {label}
                  </button>
                ))}
              </div>
            )}
            <ul className="plane-legend" aria-label="Leyenda del plano">
              <li><i className="legend-dot positive-dot" aria-hidden="true" /> Positiva</li>
              <li><i className="legend-dot negative-dot" aria-hidden="true" /> Negativa</li>
              {points.length > 0 && (
                <li className="field-legend"><i className="point-icon" aria-hidden="true"><span>P</span></i> Punto de medición · Campo (N/C)</li>
              )}
              {geometryVisible && <li><i className="legend-line" aria-hidden="true" /> Geometría</li>}
              {layers.vectors && (
                <>
                  <li><i className="legend-arrow" aria-hidden="true">→</i> Fuerza individual</li>
                  <li><i className="legend-arrow net-arrow" aria-hidden="true">⟶</i> Fuerza neta</li>
                </>
              )}
            </ul>
            {layers.vectors && <p className="geometry-note">Las flechas de fuerza comparten una escala visual. Los valores en newtons se muestran en Resultados.</p>}
            {points.length > 0 && (fieldLayers.individual || fieldLayers.total) && (
              <p className="geometry-note">Las flechas de campo usan una escala visual comprimida común a todos los puntos.</p>
            )}
          </section>

          {mode === 'measure' && (
            <section aria-label="Puntos de medición">
              <MeasurementEditor key={`new-${dimension}-${nextPointId}`} dimension={dimension} onSave={savePoint} />
              {selectedPoint && (
                <MeasurementEditor key={JSON.stringify([dimension, selectedPoint])}
                  point={selectedPoint} dimension={dimension}
                  onSave={position => savePoint(position, selectedPoint.id)}
                  onDelete={() => deletePoint(selectedPoint.id)} />
              )}
            </section>
          )}
          <ConfigurationSelector onLoad={loadConfiguration} />
        </div>

        <div className="left-stack">
          <FieldResults measurements={measurements} selectedId={selectedPointId} dimension={dimension} onSelect={selectPoint} />
          <section className="charge-panel">
            <h2 className="icon-heading"><Icon name="charge" /> Cargas ({charges.length})</h2>
            <ul className="charge-list">
              {charges.map(charge => (
                <li key={charge.id}>
                  <button
                    type="button"
                    className="charge-item"
                    aria-pressed={charge.id === selected?.id}
                    onClick={() => selectFromList(charge.id)}
                  >
                    <strong className="charge-id" style={{ borderColor: chargeAppearance(charge).accent, color: chargeAppearance(charge).accent }}>
                      <Icon name={charge.q > 0 ? 'plus' : charge.q < 0 ? 'minus' : 'neutral'} /> q{charge.id}
                    </strong>
                    <span className={charge.q > 0 ? 'positive-value' : charge.q < 0 ? 'negative-value' : 'charge-position-value'}>
                      {formatCharge(charge.q)} µC{charge.q === 0 && ' · Neutra'}
                    </span>
                    <span className="charge-position">
                      {dimension === '1D' ? <>x = {formatLength(charge.x)}</> : <>({formatLength(charge.x)}, {formatLength(charge.y)})</>} m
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
        </div>
        <ForceResults result={forceResult} selected={selected} charges={charges} dimension={dimension} />
      </main>
    </div>
  );
}

export default App;
