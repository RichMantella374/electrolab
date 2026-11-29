# `src/components/ConfigurationSelector.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/ConfigurationSelector.tsx)

Presenta presets y prepara parámetros físicos para solicitar a App la carga de una configuración.

## Contrato y relaciones

Exporta por defecto `ConfigurationSelector({onLoad})`. El callback recibe `Configuration` y devuelve error o `null`. El formulario conserva `preset`, `first`, `second` y `error`.

**Importaciones y cargas directas** · `react`, [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md).

## Preparar parámetros

[Fuente, líneas 7–23](../../src/components/ConfigurationSelector.tsx#L7-L23)

```tsx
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
```

El preset inicial es un par y los campos comienzan con «2». `first` corresponde a separación o lado. El triángulo usa 4 m de referencia. La segunda distancia se lee solo en la línea de tres; los demás usan 1 como argumento auxiliar. El envío admite solo distancias positivas finitas y delega en `createConfiguration`.

## Render condicional

[Fuente, líneas 25–51](../../src/components/ConfigurationSelector.tsx#L25-L51)

```tsx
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
```

El selector nativo actualiza el preset y borra el aviso. Cambia la etiqueta del primer campo y se monta u omite el segundo. Los inputs conservan cadenas hasta submit. App puede rechazar configuraciones si provocan colisiones con observaciones o si el campo se desborda.

## Ejemplo y comprobación

Cuadrado de lado `2` produce cuatro cargas y seis aristas. App decide si acepta el reemplazo en el experimento activo.

## Lecturas relacionadas

- [`src/geometry/presets.ts`](src-geometry-presets-ts.md)
- [`src/App.tsx`](src-App-tsx.md)
