# `src/App.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/App.tsx)

Es el componente raíz de la simulación. Une herramientas, editores y paneles con la escena, y coordina cuándo validar, calcular o registrar un cambio.

## Contrato y relaciones

Exporta por defecto `App()`, sin props. Devuelve el árbol JSX. Los paneles reciben datos calculados y callbacks; el Canvas aporta eventos y un método imperativo de proyección. `GeometryMode` alterna todas las capas habilitadas o solo las conexiones de la selección.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md), [`src/components/SegmentedControl.tsx`](src-components-SegmentedControl-tsx.md), `react`, [`src/components/ElementPalette.tsx`](src-components-ElementPalette-tsx.md), [`src/simulation/history.ts`](src-simulation-history-ts.md), [`src/simulation/placement.ts`](src-simulation-placement-ts.md), [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md), [`src/simulation/selection.ts`](src-simulation-selection-ts.md), [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/components/FieldResults.tsx`](src-components-FieldResults-tsx.md), [`src/components/MeasurementEditor.tsx`](src-components-MeasurementEditor-tsx.md), [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/validation/measurements.ts`](src-validation-measurements-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/components/ChargeEditor.tsx`](src-components-ChargeEditor-tsx.md), [`src/components/ConfigurationSelector.tsx`](src-components-ConfigurationSelector-tsx.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md), [`src/types/chargeAppearance.ts`](src-types-chargeAppearance-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md), [`src/components/ForceResults.tsx`](src-components-ForceResults-tsx.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/App.css`](src-App-css.md).

## Estado inicial y clases de información

[Fuente, líneas 35–60](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L35-L60)

```tsx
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
```

- 35–39. Tres cargas iniciales incluyen posición en metros y magnitud en µC.
- 42–47. `useState` recibe un inicializador perezoso. El historial almacena el experimento actual, con cargas, puntos, aristas, dimensión, selecciones y contadores. La desestructuración lee esos campos sin copiarlos.
- 48. `useRef` guarda el acceso a `PlaneHandle`. Cambiar `.current` no provoca render.
- 49–52. Signo, herramienta y candidato a eliminación controlan la interacción. Preparar la eliminación es un estado separado de seleccionar.
- 53–60. Vista, geometría visible, modo de geometría, aviso y capas viven fuera de las acciones registradas. La selección se incluye en las instantáneas, pero cambiarla por sí sola no agrega una acción.

## Datos derivados para los tres paneles

[Fuente, líneas 62–78](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L62-L78)

```tsx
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
```

`useMemo` reutiliza un cálculo mientras sus dependencias conserven identidad. En 62–69 se resuelven capas efectivas. Por ejemplo, ocultar etiquetas anula magnitudes; el modo de selección oculta lados, diagonales y ángulos. En 71–78, `find` recupera la carga o punto actual, `calculateForces` se llama solo para una carga seleccionada con al menos dos cargas y `map` evalúa el campo en cada punto. Estas salidas derivadas se recalculan tras deshacer o editar.

## Registro normal y teclas

[Fuente, líneas 80–103](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L80-L103)

```tsx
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
```

`commit` recibe una función; el setter funcional usa el historial más reciente de React. `updateSelection` modifica solo `present`. `useCallback` mantiene estable el callback para el efecto que registra `keydown`. El efecto instala y retira el mismo listener. Se limpia el candidato a eliminación y el aviso al viajar por el historial. Se llama a `preventDefault` solo para un atajo reconocido que otro manejador no haya consumido.

## Edición y borrado de puntos

[Fuente, líneas 105–134](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L105-L134)

```tsx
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
```

Seleccionar desde el panel cambia a medir y limpia la eliminación pendiente. Una alta numérica delega en `createPlacement`. Una edición fuerza Y = 0 en 1D, comprueba campo y duplicados, conserva el ID y no registra coordenadas idénticas. Al borrar, `filter` construye otra colección y limpia la selección del punto en la misma instantánea.

## Arrastre en una transacción

[Fuente, líneas 136–161](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L136-L161)

```tsx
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
```

- 137–139. Se limpian los avisos y las eliminaciones pendientes, incluso al desplazar el fondo. Solo un elemento abre una transacción.
- 140–149. `beginDrag` captura el experimento antes de seleccionar el objeto arrastrado; el presente provisional identifica la carga o el punto.
- 152–156. Se aplica `moveElement` solo con base abierta, utilizando la dimensión de la instantánea más reciente. La expansión conserva metadatos de la escena.
- 159–160. El final decide cancelar o registrar un único movimiento.

## Paleta y colocación

[Fuente, líneas 163–191](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L163-L191)

```tsx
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
```

`createPlacement` prueba con la escena visible para obtener un mensaje de error y vuelve a validar contra el estado más reciente en el setter. Elegir una herramienta prepara medir o colocar. Para el arrastre externo, el ref del Canvas convierte la posición de cliente; `undefined` o `null` indican que no hay destino en el plano. La vista previa consulta la validez sin guardar y el drop usa el mismo camino de creación. Al crear un punto se activa medir; después de crear una carga se conserva la herramienta previa.

## Semántica de clic en el plano

[Fuente, líneas 197–239](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L197-L239)

```tsx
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
```

`elementClick` separa carga de punto. En modo selección un segundo clic sobre el mismo destino elimina. En medición, hacer clic en una carga solo muestra el aviso de coincidencia. Borrar una carga remueve también sus aristas y deja sin objetivo el panel de fuerzas. En un hueco, medir crea un punto, seleccionar limpia las selecciones y colocar crea una carga con el signo activo. Seleccionar desde la lista de cargas en 241–245 reinicia el modo de selección sin preparar eliminación.

## Limpiar, cargar y proyectar

[Fuente, líneas 247–301](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L247-L301)

```tsx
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
```

Limpiar elimina cargas, puntos, aristas y selecciones, y mantiene los contadores de la instantánea. Una configuración validada reemplaza cargas y aristas, conserva los puntos existentes y pide confirmación si debe proyectarlos a 1D. Restaurar el ejemplo usa esa misma operación con las cargas iniciales de 2D. Al cambiar a 1D desde el selector se prepara una copia con Y = 0, se valida el conjunto, se pide confirmación si hay posiciones que cambian y se descartan las aristas en esa proyección. Cualquier cambio de dimensión aceptado queda registrado.

## Edición de cargas

[Fuente, líneas 303–315](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L303-L315)

```tsx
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
```

La copia candidata conserva el ID y reemplaza la carga editada. Se validan todos los campos y fuerzas. La función retorna un mensaje al formulario o `null`. Una edición sin cambios devuelve la misma instantánea.

## Cabecera y navegación del plano

[Fuente, líneas 322–352](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L322-L352)

```tsx
          <p>Simulador de electrostática</p>
        </div>
        <div className="toolbar">
          <button type="button" disabled={!history.past.length || Boolean(history.dragBase)} title="Deshacer (Ctrl + Z)"
            onClick={() => historyAction('undo')}><Icon name="undo" /> Deshacer</button>
          <button type="button" disabled={!history.future.length || Boolean(history.dragBase)} title="Rehacer (Ctrl + Y)"
            onClick={() => historyAction('redo')}><Icon name="redo" /> Rehacer</button>
          <button type="button" onClick={clearPlane}>Limpiar plano</button>
          <button type="button" onClick={restoreExample}>Restaurar ejemplo</button>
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
```

Los botones de historial se desactivan si falta pasado o futuro o hay un arrastre. Se incluyen nombre y texto de atajo en `title`. Los selectores de dimensión y estilo usan radios controlados; cambiar a 1D sigue invocando la validación y confirmación. El selector Geometría cambia el filtro visual, no las conexiones almacenadas.

## Contrato de render y paneles

[Fuente, líneas 390–408](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/App.tsx#L390-L408)

```tsx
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
```

El Canvas recibe props precomputadas. Sus callbacks marcan inicio, muestra y fin de un arrastre y distinguen clic sobre un objeto de clic libre. El resto del JSX, 410–525, explica el modo, controla visibilidad y leyenda, presenta el editor de mediciones y configuraciones, y usa la columna izquierda para campo y cargas. Las claves de los editores incluyen datos relevantes para reiniciar sus campos controlados al cambiar de objeto o coordenadas. El panel de fuerzas recibe la misma fuerza neta que se dibuja.

## Ejemplo y comprobación

En 2D, elige «Punto P» y pulsa un hueco. La colocación valida el candidato, actualiza la instantánea y devuelve al Canvas los campos derivados. Deshacer restaura puntos, contadores y selección. Ni el zoom ni cambiar el tema son acciones registradas.

## Lecturas relacionadas

- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
- [`src/components/ElementPalette.tsx`](src-components-ElementPalette-tsx.md)
- [`src/simulation/history.ts`](src-simulation-history-ts.md)
- [`src/simulation/placement.ts`](src-simulation-placement-ts.md)

## Integración JSON en main

El callback [openExperiment](../../src/App.tsx#L279) importa la instantánea mediante el historial, limpia la eliminación pendiente y vuelve a la herramienta de selección cuando hay cambios. La [barra superior](../../src/App.tsx#L347) conecta los controles al experimento actual. [Ficha de los controles](src-components-ExperimentFiles-tsx.md).
