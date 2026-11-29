# `src/components/ElementPalette.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/ElementPalette.tsx)

Ofrece cuatro elementos que se pueden elegir con clic o llevar al plano con el puntero. Muestra una vista previa durante el desplazamiento.

## Contrato y relaciones

Exporta por defecto `ElementPalette({active,onChoose,checkDrop,onDrop})`. Recibe la opción activa. `checkDrop` clasifica coordenadas de cliente y `onDrop` solicita crear el elemento. El componente no guarda entidades del experimento.

**Importaciones y cargas directas** · `react`, `react-dom`, [`src/simulation/placement.ts`](src-simulation-placement-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/components/Icon.tsx`](src-components-Icon-tsx.md).

## Opciones y datos del gesto

[Fuente, líneas 8–32](../../src/components/ElementPalette.tsx#L8-L32)

```tsx
const tools = [
  { value: 1, label: 'Positiva', icon: 'plus', tone: 'positive' },
  { value: -1, label: 'Negativa', icon: 'minus', tone: 'negative' },
  { value: 0, label: 'Neutra', icon: null, tone: 'neutral' },
  { value: 'point', label: 'Punto P', icon: 'point', tone: 'point' },
] as const;

type Tool = typeof tools[number];
type Gesture = { pointerId: number; tool: Tool; start: Vector2; moved: boolean };

function Symbol({ tool }: { tool: Tool }) {
  return <span className={`palette-symbol ${tool.tone}`} aria-hidden="true">{tool.icon ? <Icon name={tool.icon} /> : '0'}</span>;
}

export default function ElementPalette({ active, onChoose, checkDrop, onDrop }: {
  active: PaletteElement | null;
  onChoose: (element: PaletteElement) => void;
  checkDrop: (element: PaletteElement, client: Vector2) => 'valid' | 'invalid' | 'outside';
  onDrop: (element: PaletteElement, client: Vector2) => void;
}) {
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  const [preview, setPreview] = useState<{ tool: Tool; client: Vector2; status: ReturnType<typeof checkDrop> } | null>(null);
```

`as const` mantiene los literales y `typeof tools[number]` obtiene un tipo de elemento de la lista. El símbolo decorativo usa SVG y para neutra pinta «0». Refs guardan el gesto, la supresión de clic y la función de limpieza. `preview` es estado porque actualiza la representación. El efecto llama a la limpieza al desmontar.

## Inicio y seguimiento

[Fuente, líneas 34–59](../../src/components/ElementPalette.tsx#L34-L59)

```tsx
  function start(event: PointerEvent<HTMLButtonElement>, tool: Tool) {
    if (event.button !== 0 || gesture.current) return;
    event.preventDefault();
    const button = event.currentTarget;
    button.focus({ preventScroll: true });
    suppressClick.current = false;
    const current: Gesture = { pointerId: event.pointerId, tool, start: { x: event.clientX, y: event.clientY }, moved: false };
    gesture.current = current;

    function move(pointer: globalThis.PointerEvent) {
      if (current.pointerId !== pointer.pointerId) return;
      const client = { x: pointer.clientX, y: pointer.clientY };
      if (!current.moved && Math.hypot(client.x - current.start.x, client.y - current.start.y) < 5) return;
      current.moved = true;
      setPreview({ tool: current.tool, client, status: checkDrop(current.tool.value, client) });
    }

    function finish(pointer: globalThis.PointerEvent) {
      if (current.pointerId !== pointer.pointerId) return;
      const client = { x: pointer.clientX, y: pointer.clientY };
      const dragged = current.moved || Math.hypot(client.x - current.start.x, client.y - current.start.y) >= 5;
      const cancelled = pointer.type !== 'pointerup';
      cleanup.current?.();
      setPreview(null);
      suppressClick.current = dragged || cancelled;
      if (dragged && !cancelled) onDrop(current.tool.value, client);
```

- 35–41. Se acepta el botón primario y un gesto a la vez. Se evita el comportamiento nativo, se conserva el foco sin desplazar la página y se recuerda el puntero.
- 43–48. La distancia en píxeles CSS activa el arrastre a partir de 5. La vista previa obtiene su estado del callback que consulta App.
- 51–59. Al finalizar, se vuelve a comprobar el desplazamiento. Solo `pointerup` puede entregar un drop; una cancelación despeja representación y evita el clic posterior.

## Captura, clic y portal

[Fuente, líneas 62–96](../../src/components/ElementPalette.tsx#L62-L96)

```tsx
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', finish, true);
    document.addEventListener('pointercancel', finish, true);
    button.addEventListener('lostpointercapture', finish);
    cleanup.current = () => {
      gesture.current = null;
      cleanup.current = null;
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', finish, true);
      document.removeEventListener('pointercancel', finish, true);
      button.removeEventListener('lostpointercapture', finish);
      if (button.hasPointerCapture(current.pointerId)) button.releasePointerCapture(current.pointerId);
    };
    button.setPointerCapture(event.pointerId);
  }
  return (
    <div className="element-palette" role="group" aria-label="Paleta de elementos">
      {tools.map(tool => (
        <button key={tool.label} type="button" aria-pressed={active === tool.value}
          onPointerDown={event => start(event, tool)}
          onClick={event => {
            if (!suppressClick.current || event.detail === 0) onChoose(tool.value);
            suppressClick.current = false;
          }}>
          <Symbol tool={tool} /> {tool.label}
        </button>
      ))}
      {preview && createPortal(
        <span className="palette-preview" data-drop={preview.status} style={{ left: preview.client.x, top: preview.client.y }} aria-hidden="true">
          <Symbol tool={preview.tool} />
        </span>, document.body,
      )}
    </div>
  );
}
```

Se escuchan movimiento, final y cancelación en el documento durante el gesto, además de pérdida de captura en el botón. La limpieza los elimina y libera la captura. Un clic sin arrastre elige la herramienta; `event.detail === 0` permite activación por teclado. `createPortal` dibuja la copia flotante en `document.body` para posicionarla por coordenadas de cliente y evitar recortes del contenedor.

## Ejemplo y comprobación

Arrastra «Neutra» hasta un hueco. El halo indica validez y al soltar App crea qn con 0 µC. Si se suelta fuera, la vista previa desaparece y el experimento se conserva.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/simulation/placement.ts`](src-simulation-placement-ts.md)
- [`src/components/Icon.tsx`](src-components-Icon-tsx.md)
- [`src/App.css`](src-App-css.md)
