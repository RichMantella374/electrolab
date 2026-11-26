import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Dimension } from '../geometry/presets';
import type { Charge } from '../types/Charge';
import { finiteNumber } from '../validation/charges';

type ChargeEditorProps = {
  charge: Charge;
  dimension: Dimension;
  onSave: (charge: Charge) => string | null;
};

export default function ChargeEditor({ charge, dimension, onSave }: ChargeEditorProps) {
  const [q, setQ] = useState(String(charge.q));
  const [x, setX] = useState(String(charge.x));
  const [y, setY] = useState(String(charge.y));
  const [error, setError] = useState<string | null>(null);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQ = finiteNumber(q);
    const nextX = finiteNumber(x);
    const nextY = dimension === '1D' ? 0 : finiteNumber(y);

    if (nextQ === null || nextX === null || nextY === null) {
      setError('Introduce números finitos en todos los campos.');
      return;
    }

    setError(onSave({ id: charge.id, q: nextQ, x: nextX, y: nextY }));
  }

  return (
    <form className="lab-form" onSubmit={save} noValidate>
      <h3>Editar q{charge.id}</h3>
      <div className="lab-fields">
        <label>Carga (µC)<input type="text" inputMode="decimal" value={q} onChange={event => setQ(event.target.value)} /></label>
        <label>X (m)<input type="text" inputMode="decimal" value={x} onChange={event => setX(event.target.value)} /></label>
        {dimension === '2D' && (
          <label>Y (m)<input type="text" inputMode="decimal" value={y} onChange={event => setY(event.target.value)} /></label>
        )}
        <button type="submit">Aplicar cambios</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
