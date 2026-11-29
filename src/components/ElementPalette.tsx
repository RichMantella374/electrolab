import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { PaletteElement } from '../simulation/placement';
import type { Vector2 } from '../types/vectors';
import Icon from './Icon';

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
    }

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
