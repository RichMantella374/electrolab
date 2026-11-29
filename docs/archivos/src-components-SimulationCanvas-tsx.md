# `src/components/SimulationCanvas.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/SimulationCanvas.tsx)

Dibuja el experimento y transforma eventos del navegador en acciones para App. Conserva la cámara en estado local.

## Contrato y relaciones

Exporta `PlaneHandle` con `positionAt(client)` y, por defecto, `SimulationCanvas(props)`. Los callbacks distinguen clic, movimiento y fin de gesto. La física llega calculada en las props; el componente mantiene solo el estado visual y del puntero.

**Importaciones y cargas directas** · `react`, [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md), [`src/simulation/moveElement.ts`](src-simulation-moveElement-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/canvas/drawAxes.ts`](src-canvas-drawAxes-ts.md), [`src/canvas/drawCharges.ts`](src-canvas-drawCharges-ts.md), [`src/canvas/drawForceVectors.ts`](src-canvas-drawForceVectors-ts.md), [`src/canvas/drawFieldMeasurements.ts`](src-canvas-drawFieldMeasurements-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/canvas/drawConnections.ts`](src-canvas-drawConnections-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md), [`src/canvas/drawVertexAngles.ts`](src-canvas-drawVertexAngles-ts.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md), [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md).

## Props y recursos persistentes

[Fuente, líneas 29–68](../../src/components/SimulationCanvas.tsx#L29-L68)

```tsx
export type PlaneHandle = { positionAt: (client: Vector2) => Vector2 | null };

type SimulationCanvasProps = {
  charges: readonly Charge[];
  selected: Charge | undefined;
  edges: readonly GeometryEdge[];
  dimension: Dimension;
  style: PlaneStyle;
  forceResult: ReturnType<typeof calculateForces> | null;
  layers: GeometryLayers & { labels: boolean; magnitudes: boolean; angles: boolean; vectors: boolean };
  measurements: readonly FieldMeasurement[];
  selectedPointId: number | null;
  fieldLayers: FieldLayers;
  onElementClick: (element: MovableElement) => void;
  onPositionClick: (x: number, y: number) => void;
  ref?: Ref<PlaneHandle>;
  onDragStart: (element?: MovableElement) => void;
  onDragEnd?: (cancelled: boolean) => void;
  onElementMove: (element: MovableElement, position: Vector2) => void;
  dragError: string | null;
};

type ActiveDrag = MovableElement | { kind: 'background' };

export default function SimulationCanvas({
  charges, selected, edges, dimension, style, forceResult, layers, onPositionClick,
  measurements, selectedPointId, fieldLayers, onElementClick, onDragStart, onElementMove, dragError, onDragEnd, ref,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<PointerDrag | null>(null);
  const frameRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState<ActiveDrag | null>(null);
  const [hovering, setHovering] = useState(false);
  const [view, setView] = useState<Viewport>(DEFAULT_VIEWPORT);
  const [display, setDisplay] = useState({ width: WIDTH, height: HEIGHT, density: 1 });
  const rejected = dragging?.kind !== 'background' && dragging !== null && dragError !== null;

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);
```

`readonly` expresa que el componente no debe modificar las colecciones recibidas. `ReturnType` alinea las fuerzas con el motor sin duplicar la estructura. El ref externo expone la conversión usada por la paleta. Los refs locales conservan el nodo Canvas, el objeto del gesto y el identificador de `requestAnimationFrame`. `dragging`, `hovering`, `view` y `display` son estados porque afectan cursores, imagen o resolución. Al desmontar, se cancela un frame pendiente.

## Medición HiDPI

[Fuente, líneas 70–97](../../src/components/SimulationCanvas.tsx#L70-L97)

```tsx
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let densityQuery: MediaQueryList | undefined;

    function measure() {
      const rect = canvas!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const density = window.devicePixelRatio || 1;
      setDisplay(previous => previous.width === rect.width && previous.height === rect.height && previous.density === density
        ? previous : { width: rect.width, height: rect.height, density });
    }

    function trackDensity() {
      densityQuery?.removeEventListener('change', trackDensity);
      densityQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      densityQuery.addEventListener('change', trackDensity);
      measure();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    trackDensity();
    return () => {
      observer.disconnect();
      densityQuery?.removeEventListener('change', trackDensity);
    };
  }, []);
```

- 71–77. Se lee el rectángulo de cliente y se evita medir un nodo sin tamaño.
- 78–80. Se registra DPR junto con las dimensiones CSS; el setter conserva la referencia anterior si nada cambió.
- 83–88. Se reinstala una consulta de medios para detectar cambios de densidad, incluidos cambios de pantalla.
- 90–96. `ResizeObserver` observa tamaño y se desmonta junto con el listener. Un `useLayoutEffect` sincroniza medición con el ciclo de pintura del navegador.

## Render de una escena

[Fuente, líneas 99–136](../../src/components/SimulationCanvas.tsx#L99-L136)

```tsx
  const drawScene = useCallback((canvas: HTMLCanvasElement, width: number, height: number) => {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
    const palette = planePalettes[style];
    const annotations = createCanvasLabels(ctx, palette, Math.min(1.95, Math.max(1, 650 / display.width)));
    drawAxes(ctx, WIDTH, HEIGHT, view, dimension, palette, annotations);
    const toCanvas = (charge: Charge) => toCanvasPoint(charge, view);
    const segments = geometrySegments(charges, selected, edges, layers).map(segment => ({
      ...segment,
      start: toCanvas(segment.start),
      end: toCanvas(segment.end),
    }));

    drawConnections(ctx, segments, palette);
    if (layers.angles) drawVertexAngles(vertexAngles(charges, edges), view, annotations);
    if (selected && forceResult && layers.vectors) {
      drawForceVectors(ctx, toCanvas(selected), forceResult, palette, annotations);
    }
    if (layers.distances) drawDistanceLabels(segments, annotations);
    drawFieldMeasurements(ctx, measurements, selectedPointId, fieldLayers, point => toCanvasPoint(point, view), palette,
      annotations, display.width / WIDTH, dragging?.kind === 'point' ? dragging.id : undefined, rejected);
    drawCharges(ctx, charges, toCanvas, palette, annotations, {
      selectedId: selected?.id, style, ...layers,
      draggingId: dragging?.kind === 'charge' ? dragging.id : undefined, rejected,
    });
    annotations.paint();
  }, [charges, selected, edges, dimension, style, forceResult, layers, view, measurements, selectedPointId, fieldLayers, dragging, rejected, display.width]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const buffer = canvasResolution(display.width, display.height, display.density);
    drawScene(canvas, buffer.width, buffer.height);
  }, [display, drawScene]);
```

- 100–103. Cambiar ancho o alto interno reasigna el búfer; se omite si ya coincide. Sin contexto 2D no se dibuja.
- 105. `setTransform` reemplaza la matriz completa. Divide el búfer efectivo por 900 × 560 para dibujar siempre en unidades lógicas.
- 106–114. Paleta, colector de etiquetas y conversión de segmentos a pantalla. Se conserva su distancia física.
- 116–128. Se pintan geometría, fuerzas, campos y marcadores; las etiquetas se encolan primero y se pintan al final. Las capas deciden qué dibujar.
- 129–136. `useCallback` se recrea cuando cambian dependencias visuales. El efecto vuelve a calcular el búfer y a dibujar.

## Rueda, posiciones y detección

[Fuente, líneas 143–192](../../src/components/SimulationCanvas.tsx#L143-L192)

```tsx
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      if (dragRef.current) return;
      const { x, y } = clientToPlane(event.clientX, event.clientY, canvas!.getBoundingClientRect());
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      setView(previous => zoomViewport(previous, x, y, factor));
    }

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  function placementPosition(pixel: Vector2, viewport: Viewport) {
    const world = toWorldPoint(pixel, viewport);
    return { x: Math.round(world.x * 2) / 2, y: dimension === '1D' ? 0 : Math.round(world.y * 2) / 2 };
  }

  useImperativeHandle(ref, () => ({
    positionAt(client) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect || !containsClientPoint(client.x, client.y, rect)) return null;
      return placementPosition(clientToPlane(client.x, client.y, rect), view);
    },
  }));

  function pointerSample(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      client: { x: event.clientX, y: event.clientY },
      canvas: clientToPlane(event.clientX, event.clientY, rect),
    };
  }

  function hitElement(pixel: Vector2) {
    let best: (MovableElement & { position: Vector2 }) | undefined;
    let nearest = Infinity;

    function consider(kind: MovableElement['kind'], item: Vector2 & { id: number }, radius: number) {
      const center = toCanvasPoint(item, view);
      const distance = Math.hypot(pixel.x - center.x, pixel.y - center.y);
      if (distance <= radius && distance <= nearest) {
        best = { kind, id: item.id, position: item };
        nearest = distance;
      }
    }

    for (const { point } of measurements) consider('point', point, MEASUREMENT_HIT_RADIUS);
    for (const charge of charges) consider('charge', charge, CHARGE_HIT_RADIUS);
    return best;
  }
```

La rueda bloquea el desplazamiento de página sobre el Canvas y cambia el zoom alrededor del puntero. Se ignora durante un gesto. `placementPosition` convierte a metros, redondea colocación a medios metros y fuerza Y = 0 en 1D. `useImperativeHandle` valida límites para la paleta. `pointerSample` guarda cliente y coordenadas lógicas. `hitElement` compara distancias a centros y se queda con el más cercano dentro de su radio; las cargas se recorren después de los puntos, por lo que ganan un empate exacto.

## Eventos y último fotograma

[Fuente, líneas 194–261](../../src/components/SimulationCanvas.tsx#L194-L261)

```tsx
  function handleCanvasPress(drag: PointerDrag) {
    if (drag.target) {
      const { kind, id } = drag.target;
      onElementClick({ kind, id });
      return;
    }
    const { x, y } = placementPosition(drag.latest.canvas, drag.view);
    onPositionClick(x, y);
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || dragRef.current) return;
    const sample = pointerSample(event);
    dragRef.current = beginPointerDrag(event.pointerId, sample, view, hitElement(sample.canvas));
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trackDrag(drag: PointerDrag, sample: ReturnType<typeof pointerSample>) {
    const wasMoving = drag.moved;
    if (!updatePointerDrag(drag, sample)) return false;
    if (!wasMoving) {
      setDragging(drag.target ?? { kind: 'background' });
      onDragStart(drag.target);
    }
    return true;
  }

  function applyDrag(drag: PointerDrag) {
    if (drag.target) onElementMove(drag.target, elementDragPosition(drag));
    else setView(backgroundDragViewport(drag));
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) {
      setHovering(Boolean(hitElement(pointerSample(event).canvas)));
      return;
    }
    if (drag.pointerId !== event.pointerId || !trackDrag(drag, pointerSample(event))) return;

    if (frameRef.current === null) {
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        if (dragRef.current === drag) applyDrag(drag);
      });
    }
  }

  function finishPointer(event: PointerEvent<HTMLCanvasElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (!cancelled) {
      if (trackDrag(drag, pointerSample(event))) applyDrag(drag);
      else handleCanvasPress(drag);
    }
    if (drag.moved && drag.target) onDragEnd?.(cancelled);
    dragRef.current = null;
    setDragging(null);
    setHovering(!cancelled && Boolean(drag.target));
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
```

- 194–202. El clic envía destino o posición vacía a App.
- 204–209. Solo botón primario con ningún gesto activo. `setPointerCapture` conserva eventos del mismo puntero al cruzar el borde.
- 211–218. Se notifica inicio una sola vez para el elemento o fondo al superar el umbral.
- 221–239. Las muestras mueven físicamente el elemento o solo la cámara. El frame usa la última muestra del mismo gesto.
- 242–260. En el final se cancela el frame pendiente. En `pointerup` se aplica la última posición antes de informar el fin; cancelar evita esa muestra. Se limpia el ref, estado visual y captura. El historial recibe cierre solo para un arrastre de elemento.

## Zoom por botones y exportación

[Fuente, líneas 262–281](../../src/components/SimulationCanvas.tsx#L262-L281)

```tsx
  function changeZoom(factor: number) {
    setView(previous => zoomViewport(previous, WIDTH / 2, HEIGHT / 2, factor));
  }

  function savePng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = document.createElement('canvas');
    const width = Math.max(WIDTH, canvas.width);
    drawScene(image, width, Math.round(width * HEIGHT / WIDTH));
    image.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'electrolab-plano.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }
```

Los botones de zoom usan el centro del plano como ancla. El botón de restaurar reinicia cámara y el porcentaje compara escalas. Guardar PNG crea un Canvas temporal con ancho de al menos 900, renderiza la escena y usa `toBlob`. La URL temporal se revoca tras el clic de descarga. Los handlers JSX en 292–305 incluyen cancelación y pérdida de captura, cursores y aviso de error.

## Ejemplo y comprobación

Al soltar una carga después de moverla muy rápido, el Canvas usa la muestra de `pointerup` aunque el frame anterior no haya ejecutado. App registra la última posición válida junto con la base del arrastre.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md)
- [`src/canvas/canvasResolution.ts`](src-canvas-canvasResolution-ts.md)
- [`src/simulation/history.ts`](src-simulation-history-ts.md)
