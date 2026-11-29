# `src/components/ChargeEditor.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/ChargeEditor.tsx)

Edita magnitud y coordenadas de una carga. App conserva la carga definitiva y el formulario guarda textos provisionales.

## Contrato y relaciones

Exporta por defecto `ChargeEditor({charge,dimension,onSave})`. El callback recibe una carga con el mismo ID y devuelve un mensaje o `null`. React pasa estos argumentos como props.

**Importaciones y cargas directas** · `react`, [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/validation/charges.ts`](src-validation-charges-ts.md).

## Campos controlados y envío

[Fuente, líneas 7–31](../../src/components/ChargeEditor.tsx#L7-L31)

```tsx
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
```

`q`, `x` e `y` son cadenas para permitir escritura parcial, incluidos signos y separadores. `error` guarda el aviso del último envío. `save` cancela la navegación normal del formulario, convierte los textos con `finiteNumber` y fuerza Y = 0 en 1D. Comparar con `null` permite conservar 0. Si los textos son válidos, el callback decide si la escena acepta la carga.

## Interfaz y errores

[Fuente, líneas 33–47](../../src/components/ChargeEditor.tsx#L33-L47)

```tsx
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
```

Cada `value` lee estado y cada `onChange` lo actualiza. `inputMode=decimal` sugiere un teclado en móvil. El campo Y solo existe en 2D. `role=alert` anuncia el error. La clave de App reinicia el formulario cuando cambia la carga o la dimensión.

## Ejemplo y comprobación

Escribir `-1` y `2,25` en X se interpreta como −1 µC y 2,25 m. Si el destino está ocupado, se conserva la escena anterior y se muestra el error.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/validation/charges.ts`](src-validation-charges-ts.md)
