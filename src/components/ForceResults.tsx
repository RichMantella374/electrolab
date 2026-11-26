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

function ForceValue({ value, digits }: { value: number; digits: number }) {
  const [coefficient, exponent] = value.toExponential(digits).split('e');
  return <>{coefficient} × 10<sup>{Number(exponent)}</sup> N</>;
}

function VectorChips({ force, digits, dimension, net = false }: { force: Vector2; digits: number; dimension: Dimension; net?: boolean }) {
  const length = magnitude(force);
  return (
    <>
      <div><dt>Fx</dt><dd><ForceValue value={force.x} digits={digits} /></dd></div>
      {dimension === '2D' && <div><dt>Fy</dt><dd><ForceValue value={force.y} digits={digits} /></dd></div>}
      <div className={net ? 'net-force' : undefined}>
        <dt>Magnitud</dt><dd><ForceValue value={length} digits={digits} /></dd>
      </div>
      {dimension === '1D' && (
        <div><dt>Sentido</dt><dd>{force.x > 0 ? '+x →' : force.x < 0 ? '← −x' : '—'}</dd></div>
      )}
      <div><dt>Ángulo</dt><dd>{length === 0 ? '—' : (Math.atan2(force.y, force.x) * 180 / Math.PI).toFixed(1) + '°'}</dd></div>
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
          <h3>q{selected.id}</h3>
          <dl className="measurements">
            <div><dt>Carga</dt><dd>{selected.q > 0 ? '+' : ''}{selected.q} µC</dd></div>
            <div><dt>Posición</dt><dd>{dimension === '1D' ? selected.x : <>({selected.x}, {selected.y})</>} m</dd></div>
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
                  <h3>Fuerza de q{sourceId} sobre q{selected.id}</h3>
                  <dl className="measurements">
                    <div><dt>Distancia</dt><dd>{formatLength(distance)} m</dd></div>
                    {source && (
                      <>
                        <div><dt>Δx</dt><dd>{formatLength(selected.x - source.x)} m</dd></div>
                        {dimension === '2D' && <div><dt>Δy</dt><dd>{formatLength(selected.y - source.y)} m</dd></div>}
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
      <section className="net-summary" aria-label="Campo eléctrico">
        <h3>Campo eléctrico</h3>
        <p>Disponible en una etapa posterior.</p>
      </section>
    </aside>
  );
}
