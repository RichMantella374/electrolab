# `src/components/SegmentedControl.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/SegmentedControl.tsx)

Reutiliza una estructura accesible para alternar dos valores de dimensión o estilo.

## Contrato y relaciones

Exporta por defecto `SegmentedControl<T>`. `T extends string` mantiene las opciones tipadas. `options` es una tupla de dos elementos y `onChange` recibe el valor de una opción.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md).

## Radios controlados y estilos

[Fuente, líneas 4–27](../../src/components/SegmentedControl.tsx#L4-L27)

```tsx
type Option<T> = { value: T; label: string; icon: IconName };

export default function SegmentedControl<T extends string>({ name, label, value, options, onChange }: {
  name: string;
  label: string;
  value: T;
  options: readonly [Option<T>, Option<T>];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="plane-style">
      <legend>{label}</legend>
      <div className="plane-style-options" data-second={value === options[1].value}>
        {options.map(option => (
          <label key={option.value}>
            <input type="radio" name={name} value={option.value} checked={value === option.value}
              onChange={() => onChange(option.value)} />
            <span><Icon name={option.icon} />{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
```

El `fieldset` asocia la leyenda al grupo. `name` reúne los radios de una instancia. `checked` depende de la prop `value`, así que App conserva control tras cancelar una proyección. `data-second` mueve el indicador visual. Los radios reales permiten explorar opciones con flechas del teclado.

## Ejemplo y comprobación

Los radios de 1D y 2D comparten nombre `dimension`. Los estilos usan otro grupo y pueden cambiar sin proyectar coordenadas.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/App.css`](src-App-css.md)
