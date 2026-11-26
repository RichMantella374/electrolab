import type { ReactNode } from 'react';
import { chargeAppearance } from '../types/chargeAppearance';
import { formatLength } from '../geometry/segments';
import type { Dimension } from '../geometry/presets';
import type { calculateForces } from '../physics/coulomb';
import type { Charge } from '../types/Charge';
import { magnitude } from '../types/vectors';
import type { Vector2 } from '../types/vectors';

type ForceResultsProps = {
  result: ReturnType<typeof calculateForces> | null;
  selected: Charge | undefined;
  charges: readonly Charge[];
  dimension: Dimension;
};

const icons = {
  Carga: '⊕',
  Posición: '⌖',
  Distancia: '↔',
  Fx: '→',
  Fy: '↑',
  Magnitud: '‖F‖',
  Ángulo: '∠',
  Sentido: '⇄',
  Δx: '↔',
  Δy: '↕',
};

function ResultChip({ label, children, highlighted }: {
  label: keyof typeof icons;
  children: ReactNode;
  highlighted?: boolean;
}) {
  return (
    <div className={highlighted ? 'net-force' : undefined}>
      <dt><span className="result-icon" aria-hidden="true">{icons[label]}</span>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function ForceValue({ value, digits }: { value: number; digits: number }) {
  const [coefficient, exponent] = value.toExponential(digits).split('e');
  return <>{coefficient} × 10<sup>{Number(exponent)}</sup> N</>;
}

function VectorChips({ force, digits, dimension, net = false }: { force: Vector2; digits: number; dimension: Dimension; net?: boolean }) {
  const length = magnitude(force);
  return (
    <>
      <ResultChip label="Fx"><ForceValue value={force.x} digits={digits} /></ResultChip>
      {dimension === '2D' && <ResultChip label="Fy"><ForceValue value={force.y} digits={digits} /></ResultChip>}
      <ResultChip label="Magnitud" highlighted={net}>
        <ForceValue value={length} digits={digits} />
      </ResultChip>
      {dimension === '1D' && (
        <ResultChip label="Sentido">{force.x > 0 ? '+x →' : force.x < 0 ? '← −x' : '—'}</ResultChip>
      )}
      <ResultChip label="Ángulo">{length === 0 ? '—' : (Math.atan2(force.y, force.x) * 180 / Math.PI).toFixed(1) + '°'}</ResultChip>
    </>
  );
}

export default function ForceResults({ result, selected, charges, dimension }: ForceResultsProps) {
  const sources = new Map(charges.map(charge => [charge.id, charge]));

  return (
    <aside className="results-panel" aria-labelledby="results-title">
      <h2 id="results-title">Resultados</h2>
      {selected && (
        <section className="target" aria-label="Carga seleccionada">
          <h3>Carga seleccionada <span className="result-charge" style={{ borderColor: chargeAppearance(selected).accent }}>q{selected.id}</span></h3>
          <dl className="measurements">
            <ResultChip label="Carga">{selected.q > 0 ? '+' : ''}{selected.q} µC</ResultChip>
            <ResultChip label="Posición">{dimension === '1D' ? selected.x : <>({selected.x}, {selected.y})</>} m</ResultChip>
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
      <section className="field-placeholder" aria-label="Campo eléctrico">
        <h3>Campo eléctrico</h3>
        <p>Disponible en una etapa posterior.</p>
      </section>
    </aside>
  );
}
