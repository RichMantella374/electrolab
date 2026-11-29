# `src/components/FieldResults.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/components/FieldResults.tsx)

Presenta campo total y aportes de las fuentes para cada punto.

## Contrato y relaciones

Exporta por defecto `FieldResults({measurements,selectedId,dimension,onSelect})`. Los helpers privados `Components` y `Direction` construyen chips. El navegador mantiene el desplegado de `details`; el componente no tiene estado React propio.

**Importaciones y cargas directas** · [`src/components/Icon.tsx`](src-components-Icon-tsx.md), [`src/geometry/segments.ts`](src-geometry-segments-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/types/MeasurementPoint.ts`](src-types-MeasurementPoint-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/components/ResultChip.tsx`](src-components-ResultChip-tsx.md).

## Términos del campo

[Fuente, líneas 8–23](../../src/components/FieldResults.tsx#L8-L23)

```tsx
function Components({ field, total = false }: { field: Vector2; total?: boolean }) {
  return (
    <>
      <ResultChip icon="x" label={total ? 'Ex total' : 'Ex'}><ScientificValue value={field.x} unit="N/C" /></ResultChip>
      <ResultChip icon="y" label={total ? 'Ey total' : 'Ey'}><ScientificValue value={field.y} unit="N/C" /></ResultChip>
    </>
  );
}

function Direction({ angle }: { angle: number | null }) {
  return (
    <ResultChip icon="angle" label="Dirección">
      {angle === null ? 'Campo nulo' : `${angle.toFixed(1)}° desde +X`}
    </ResultChip>
  );
}
```

`Components` muestra Ex y Ey en N/C y cambia los nombres para el total. `Direction` transforma `null` en «Campo nulo», o muestra grados desde +X con un decimal. El motor ya calculó esos datos.

## Puntos, selección y total

[Fuente, líneas 25–53](../../src/components/FieldResults.tsx#L25-L53)

```tsx
export default function FieldResults({ measurements, selectedId, dimension, onSelect }: {
  measurements: FieldMeasurement[];
  selectedId: number | null;
  dimension: Dimension;
  onSelect: (id: number) => void;
}) {
  return (
    <section className="results-panel field-results" aria-labelledby="field-results-title">
      <h2 id="field-results-title" className="icon-heading"><Icon name="point" /> Campo eléctrico <span className="panel-unit">N/C</span></h2>
      {!measurements.length && <p className="empty-results">Usa «Medir campo» para agregar puntos de observación.</p>}
      {measurements.map(({ point, result }) => (
        <section key={point.id} className="net-summary">
          <button type="button" className="charge-item field-point-button" aria-pressed={selectedId === point.id}
            onClick={() => onSelect(point.id)}>
            <strong><Icon name="point" /> P{point.id}</strong>
            <span>{dimension === '1D' ? `x = ${formatLength(point.x)}` : `(${formatLength(point.x)}, ${formatLength(point.y)})`} m</span>
          </button>
          {result.ok ? (
            <>
              <dl className="measurements">
                <Components field={result.total} total />
                <ResultChip icon="magnitude" label="Magnitud" highlighted><ScientificValue value={result.magnitude} unit="N/C" /></ResultChip>
                <Direction angle={result.direction} />
                {dimension === '1D' && (
                  <ResultChip icon="directions" label="Sentido">
                    {result.total.x > 0 ? '+X' : result.total.x < 0 ? '−X' : 'Nulo'}
                  </ResultChip>
                )}
              </dl>
```

`map` conserva una sección por ID. El botón controla `aria-pressed` y llama a App; seleccionar desde aquí no prepara un borrado. Se formatea la posición según la dimensión. `result.ok` permite acceder al resultado exitoso. En 1D hay un chip adicional de sentido y se mantienen Ex y Ey.

## Aportes y casos de error

[Fuente, líneas 54–77](../../src/components/FieldResults.tsx#L54-L77)

```tsx
              {result.contributions.length > 0 && (
                <details className="field-contributions">
                  <summary>Aportes por carga ({result.contributions.length})</summary>
                  <ul className="force-list">
                    {result.contributions.map(({ sourceId, field, magnitude, direction }) => (
                      <li key={sourceId}>
                        <h3>Campo de q{sourceId}</h3>
                        <dl className="measurements">
                          <Components field={field} />
                          <ResultChip icon="magnitude" label="Magnitud"><ScientificValue value={magnitude} unit="N/C" /></ResultChip>
                          <Direction angle={direction} />
                        </dl>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </>
          ) : <p className="form-error">{result.reason === 'source' ? 'Campo indefinido en una carga fuente.' : 'Campo fuera del rango numérico.'}</p>}
        </section>
      ))}
    </section>
  );
}
```

El elemento HTML `details` muestra aportes bajo demanda. Cada fila incluye componentes, magnitud y dirección de una fuente. La rama de error presenta una razón si el punto coincide con una fuente o se desborda el cálculo.

## Ejemplo y comprobación

Si fuentes simétricas producen campo total cero, la dirección indica «Campo nulo». Los aportes permiten comprobar la cancelación.

## Lecturas relacionadas

- [`src/physics/electricField.ts`](src-physics-electricField-ts.md)
- [`src/components/ResultChip.tsx`](src-components-ResultChip-tsx.md)
- [`src/App.tsx`](src-App-tsx.md)
