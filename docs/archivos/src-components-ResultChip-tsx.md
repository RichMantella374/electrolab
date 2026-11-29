# `src/components/ResultChip.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/ResultChip.tsx)

Centraliza la presentación dato–valor y la notación científica.

## Contrato y relaciones

Exporta por defecto `ResultChip({icon,label,children,highlighted})` y exporta `ScientificValue({value,digits?,unit})`. `ReactNode` permite texto, fragmentos o componentes hijos.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md), `react`.

## Semántica del chip

[Fuente, líneas 5–17](../../src/components/ResultChip.tsx#L5-L17)

```tsx
export default function ResultChip({ icon, label, children, highlighted }: {
  icon: IconName;
  label: string;
  children: ReactNode;
  highlighted?: boolean;
}) {
  return (
    <div className={highlighted ? 'net-force' : undefined}>
      <dt><span className="result-icon"><Icon name={icon} /></span>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
```

Los paneles montan los pares dentro de `dl`. `dt` es el término con icono y etiqueta, y `dd` contiene el valor. `highlighted` aplica la clase de magnitud neta.

## Formateo científico

[Fuente, líneas 19–22](../../src/components/ResultChip.tsx#L19-L22)

```tsx
export function ScientificValue({ value, digits = 3, unit }: { value: number; digits?: number; unit: string }) {
  const [coefficient, exponent] = value.toExponential(digits).split('e');
  return <>{coefficient} × 10<sup>{Number(exponent)}</sup> {unit}</>;
}
```

`toExponential(digits)` crea el coeficiente con esa cantidad de decimales. `split` separa la parte antes y después de la e. `Number` convierte el exponente y `sup` lo eleva visualmente. La función espera números finitos; el redondeo es solo de presentación.

## Ejemplo y comprobación

0,004495 N con tres decimales de coeficiente se muestra como 4.495 × 10⁻³ N.

## Lecturas relacionadas

- [`src/components/FieldResults.tsx`](src-components-FieldResults-tsx.md)
- [`src/components/ForceResults.tsx`](src-components-ForceResults-tsx.md)
- [`src/components/Icon.tsx`](src-components-Icon-tsx.md)
