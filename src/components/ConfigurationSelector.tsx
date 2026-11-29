import { useState } from 'react';
import type { FormEvent } from 'react';
import { createConfiguration } from '../geometry/presets';
import type { Configuration, Preset } from '../geometry/presets';
import { finiteNumber } from '../validation/charges';

export default function ConfigurationSelector({ onLoad }: { onLoad: (configuration: Configuration) => string | null }) {
  const [preset, setPreset] = useState<Preset>('pair');
  const [first, setFirst] = useState('2');
  const [second, setSecond] = useState('2');
  const [error, setError] = useState<string | null>(null);

  function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const a = preset === 'triangle' ? 4 : finiteNumber(first);
    const b = preset === 'line' ? finiteNumber(second) : 1;

    if (a === null || b === null || a <= 0 || b <= 0) {
      setError('Las separaciones y el lado deben ser números positivos y finitos.');
      return;
    }
    setError(onLoad(createConfiguration(preset, a, b)));
  }

  return (
    <form className="lab-form" onSubmit={load} noValidate>
      <h2>Configuraciones</h2>
      <div className="lab-fields">
        <label>Figura
          <select value={preset} onChange={event => { setPreset(event.target.value as Preset); setError(null); }}>
            <option value="pair">Dos cargas alineadas</option>
            <option value="line">Tres cargas alineadas</option>
            <option value="triangle">Triángulo</option>
            <option value="square">Cuadrado</option>
          </select>
        </label>
        {preset !== 'triangle' && (
          <label>{preset === 'square' ? 'Lado (m)' : preset === 'line' ? 'q1–q2 (m)' : 'Separación (m)'}
            <input type="text" inputMode="decimal" value={first} onChange={event => setFirst(event.target.value)} />
          </label>
        )}
        {preset === 'line' && (
          <label>q2–q3 (m)<input type="text" inputMode="decimal" value={second} onChange={event => setSecond(event.target.value)} /></label>
        )}
        <button type="submit">Cargar configuración</button>
      </div>
      <p>Cargar una configuración reemplaza las cargas del plano.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
