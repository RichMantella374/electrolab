import Icon from './Icon';
import { formatAngle, formatLength } from '../presentation/numberFormat';
import type { Dimension } from '../geometry/presets';
import type { FieldMeasurement } from '../types/MeasurementPoint';
import type { Vector2 } from '../types/vectors';
import ResultChip, { ScientificValue } from './ResultChip';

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
      {angle === null ? 'Campo nulo' : `${formatAngle(angle)}° desde +X`}
    </ResultChip>
  );
}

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
              <dl className="measurements field-total" aria-label="Campo total">
                <Components field={result.total} total />
                <ResultChip icon="magnitude" label="Magnitud" highlighted><ScientificValue value={result.magnitude} unit="N/C" /></ResultChip>
                <Direction angle={result.direction} />
                {dimension === '1D' && (
                  <ResultChip icon="directions" label="Sentido">
                    {result.total.x > 0 ? '+X' : result.total.x < 0 ? '−X' : 'Nulo'}
                  </ResultChip>
                )}
              </dl>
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
