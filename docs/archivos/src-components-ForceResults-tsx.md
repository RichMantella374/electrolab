# `src/components/ForceResults.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/ForceResults.tsx)

Organiza fuerzas sobre la carga seleccionada y expone componentes, magnitud, sentido, ángulo y geometría por fuente.

## Contrato y relaciones

Exporta por defecto `ForceResults({result,selected,charges,dimension})`. Las props permiten que falten objetivo o resultado. Sus helpers privados especializan `ResultChip` y `VectorChips`. No vuelve a invocar el motor de Coulomb.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md), [`src/components/ResultChip.tsx`](src-components-ResultChip-tsx.md), [`src/types/chargeAppearance.ts`](src-types-chargeAppearance-ts.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Iconos y componentes de fuerzas

[Fuente, líneas 18–49](../../src/components/ForceResults.tsx#L18-L49)

```tsx
const icons = {
  Carga: 'charge',
  Posición: 'position',
  Distancia: 'distance',
  Fx: 'x',
  Fy: 'y',
  Magnitud: 'magnitude',
  Ángulo: 'angle',
  Sentido: 'directions',
  Δx: 'x',
  Δy: 'y',
} as const;

function ResultChip({ label, ...props }: Omit<React.ComponentProps<typeof Chip>, 'label' | 'icon'> & { label: keyof typeof icons }) {
  return <Chip label={label} icon={icons[label]} {...props} />;
}
function VectorChips({ force, digits, dimension, net = false }: { force: Vector2; digits: number; dimension: Dimension; net?: boolean }) {
  const length = magnitude(force);
  return (
    <>
      <ResultChip label="Fx"><ScientificValue unit="N" value={force.x} digits={digits} /></ResultChip>
      {dimension === '2D' && <ResultChip label="Fy"><ScientificValue unit="N" value={force.y} digits={digits} /></ResultChip>}
      <ResultChip label="Magnitud" highlighted={net}>
        <ScientificValue unit="N" value={length} digits={digits} />
      </ResultChip>
      {dimension === '1D' && (
        <ResultChip label="Sentido">{force.x > 0 ? '+x →' : force.x < 0 ? '← −x' : '—'}</ResultChip>
      )}
      <ResultChip label="Ángulo">{length === 0 ? '—' : (Math.atan2(force.y, force.x) * 180 / Math.PI).toFixed(1) + '°'}</ResultChip>
    </>
  );
}
```

`as const` conserva nombres válidos. `Omit` reutiliza props del chip excluyendo etiqueta e icono para enlazarlos con el mapa. `VectorChips` deriva la magnitud. Fy solo aparece en 2D. En 1D el signo de Fx indica sentido. `atan2` calcula grados desde +X; para la norma cero se muestra una raya.

## Carga objetivo y fuerza neta

[Fuente, líneas 51–72](../../src/components/ForceResults.tsx#L51-L72)

```tsx
export default function ForceResults({ result, selected, charges, dimension }: ForceResultsProps) {
  const sources = new Map(charges.map(charge => [charge.id, charge]));

  return (
    <aside className="results-panel" aria-labelledby="results-title">
      <h2 id="results-title" className="icon-heading"><Icon name="vector" /> Fuerzas <span className="panel-unit">N</span></h2>
      {selected && (
        <section className="target" aria-label="Carga seleccionada">
          <h3>Carga seleccionada <span className="result-charge" style={{ borderColor: chargeAppearance(selected).accent }}>q{selected.id}</span></h3>
          <dl className="measurements">
            <ResultChip label="Carga">{selected.q > 0 ? '+' : ''}{selected.q} µC</ResultChip>
            <ResultChip label="Posición">{dimension === '1D' ? formatLength(selected.x) : <>({formatLength(selected.x)}, {formatLength(selected.y)})</>} m</ResultChip>
          </dl>
        </section>
      )}
      {selected && result ? (
        <>
          <section className="net-summary" aria-label="Fuerza neta">
            <h3>Fuerza neta</h3>
            <dl className="measurements"><VectorChips force={result.total} digits={4} dimension={dimension} net /></dl>
          </section>
          <p className="angle-reference">Ángulos medidos desde el eje +x.</p>
```

Un `Map` permite buscar fuentes por ID. El encabezado separa N de la unidad del panel de campo. De la carga objetivo se muestran posición y q en µC. La fuerza neta se imprime con cuatro decimales en el coeficiente.

## Aportes y desplazamientos

[Fuente, líneas 73–102](../../src/components/ForceResults.tsx#L73-L102)

```tsx
          <ul className="force-list">
            {result.contributions.map(({ sourceId, distance, force }) => {
              const source = sources.get(sourceId);
              return (
                <li key={sourceId}>
                  <h3>
                    Fuerza de <span className="result-charge" style={{ borderColor: source && chargeAppearance(source).accent }}>q{sourceId}</span>
                    {' '}sobre q{selected.id}
                  </h3>
                  <dl className="measurements">
                    <ResultChip label="Distancia">{formatLength(distance)} m</ResultChip>
                    {source && (
                      <>
                        <ResultChip label="Δx">{formatLength(selected.x - source.x)} m</ResultChip>
                        {dimension === '2D' && <ResultChip label="Δy">{formatLength(selected.y - source.y)} m</ResultChip>}
                      </>
                    )}
                    <VectorChips force={force} digits={3} dimension={dimension} />
                  </dl>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="empty-results">Necesitas al menos dos cargas para calcular las fuerzas.</p>
      )}
    </aside>
  );
}
```

Cada aporte tiene distancia, Δx y en 2D Δy, siempre objetivo menos fuente. Se omiten desplazamientos si la fuente no está en el mapa. Los aportes usan tres decimales en el coeficiente. Cuando no hay objetivo o resultado aparece el mensaje de estado vacío.

## Ejemplo y comprobación

Para un objetivo en (0, 0) m y una fuente en (2, 0) m, Δx es −2 m aunque la fuerza sea hacia +X si tienen signo opuesto.

## Lecturas relacionadas

- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/components/ResultChip.tsx`](src-components-ResultChip-tsx.md)
- [`src/components/FieldResults.tsx`](src-components-FieldResults-tsx.md)
