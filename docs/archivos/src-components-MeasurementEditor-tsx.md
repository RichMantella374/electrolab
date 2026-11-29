# `src/components/MeasurementEditor.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/MeasurementEditor.tsx)

Usa un formulario para crear un punto de observación o editarlo por coordenadas.

## Contrato y relaciones

Exporta por defecto `MeasurementEditor({dimension,point,onSave,onDelete})`. Las props `point` y `onDelete` son opcionales. El guardado entrega un vector de posición; App conserva o asigna el identificador.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md), `react`, [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md).

## Textos y envío

[Fuente, líneas 9–30](../../src/components/MeasurementEditor.tsx#L9-L30)

```tsx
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
```

Los estados X e Y nacen vacíos o con las coordenadas del punto. `error` conserva el mensaje recibido. El submit pasa por `finiteNumber`, fuerza Y = 0 en 1D y solo invoca el callback con ambos números válidos.

## Editor dual

[Fuente, líneas 32–46](../../src/components/MeasurementEditor.tsx#L32-L46)

```tsx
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
```

Se elige encabezado y texto del botón según exista un punto. El botón de eliminación usa tipo button para no disparar guardado. Y se omite en 1D. El formulario delega validación de fuente y duplicados en App.

## Ejemplo y comprobación

En 1D, escribir `3,5` solicita (3,5 m, 0). Si ahí reside una carga, App devuelve error.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/validation/measurements.ts`](src-validation-measurements-ts.md)
