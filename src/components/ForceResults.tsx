import type { calculateForces } from '../physics/coulomb';
import type { Charge } from '../types/Charge';
import { magnitude } from '../types/vectors';
import type { Vector2 } from '../types/vectors';

type ForceResultsProps = {
  result: ReturnType<typeof calculateForces> | null;
  selected: Charge | undefined;
  charges: readonly Charge[];
};

function ForceValue({ value, digits }: { value: number; digits: number }) {
  const [coefficient, exponent] = value.toExponential(digits).split('e');
  return <>{coefficient} × 10<sup>{Number(exponent)}</sup> N</>;
}

function VectorChips({ force, digits, net = false }: { force: Vector2; digits: number; net?: boolean }) {
  const length = magnitude(force);
  return (
    <>
      <div><dt>Fx</dt><dd><ForceValue value={force.x} digits={digits} /></dd></div>
      <div><dt>Fy</dt><dd><ForceValue value={force.y} digits={digits} /></dd></div>
      <div className={net ? 'net-force' : undefined}>
        <dt>Magnitud</dt><dd><ForceValue value={length} digits={digits} /></dd>
      </div>
      <div><dt>Ángulo</dt><dd>{length === 0 ? '—' : `${(Math.atan2(force.y, force.x) * 180 / Math.PI).toFixed(1)}°`}</dd></div>
    </>
  );
}

export default function ForceResults({ result, selected, charges }: ForceResultsProps) {
  const sources = new Map(charges.map(charge => [charge.id, charge]));

  return (
    <aside className="results-panel" aria-labelledby="results-title">
      <h2 id="results-title">Resultados</h2>
      {selected && <p className="target">Carga seleccionada <strong>q{selected.id}</strong></p>}
      {selected && result ? (
        <>
          <section className="net-summary" aria-label="Fuerza neta">
            <h3>Fuerza neta</h3>
            <dl className="measurements"><VectorChips force={result.total} digits={4} net /></dl>
          </section>
          <p className="angle-reference">Ángulos medidos desde el eje +x.</p>
          <ul className="force-list">
            {result.contributions.map(({ sourceId, distance, force }) => {
              const source = sources.get(sourceId);
              return (
                <li key={sourceId}>
                  <h3>Fuerza de q{sourceId} sobre q{selected.id}</h3>
                  <dl className="measurements">
                    <div><dt>Distancia</dt><dd>{distance.toFixed(3)} m</dd></div>
                    {source && (
                      <>
                        <div><dt>Δx</dt><dd>{(selected.x - source.x).toFixed(1)} m</dd></div>
                        <div><dt>Δy</dt><dd>{(selected.y - source.y).toFixed(1)} m</dd></div>
                      </>
                    )}
                    <VectorChips force={force} digits={3} />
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
