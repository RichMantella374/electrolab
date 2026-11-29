import Icon from './Icon';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Dimension } from '../geometry/presets';
import type { MeasurementPoint } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';
import { finiteNumber } from '../validation/charges';

type Props = {
  dimension: Dimension;
  point?: MeasurementPoint;
  onSave: (position: Vector2) => string | null;
  onDelete?: () => void;
};

export default function MeasurementEditor({ dimension, point, onSave, onDelete }: Props) {
  const [x, setX] = useState(point ? String(point.x) : '');
  const [y, setY] = useState(point ? String(point.y) : '');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextX = finiteNumber(x);
    const nextY = dimension === '1D' ? 0 : finiteNumber(y);
    if (nextX === null || nextY === null) {
      setError('Introduce coordenadas numéricas finitas.');
      return;
    }
    setError(onSave({ x: nextX, y: nextY }));
  }

  return (
    <form className="lab-form" onSubmit={submit}>
      <h3>{point ? `Editar P${point.id}` : 'Nuevo punto de medición'}</h3>
      <div className="lab-fields">
        <label>X (m)<input inputMode="decimal" value={x} onChange={event => setX(event.target.value)} /></label>
        {dimension === '2D' && (
          <label>Y (m)<input inputMode="decimal" value={y} onChange={event => setY(event.target.value)} /></label>
        )}
        <button type="submit">{point ? 'Guardar punto' : 'Agregar punto'}</button>
        {onDelete && <button type="button" onClick={onDelete}><Icon name="delete" /> Eliminar P{point?.id}</button>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
