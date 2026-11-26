import type { calculateForces } from '../physics/coulomb';

type ForceResultsProps = {
  result: ReturnType<typeof calculateForces> | null;
  targetId: number | undefined;
};

export default function ForceResults({ result, targetId }: ForceResultsProps) {
  return (
    <section className="panel results-panel">
      <h2>Fuerza eléctrica</h2>
      {result ? (
        <>
          <p>Fuerza sobre q{targetId}</p>
          <ul className="force-list">
            {result.contributions.map(({ sourceId, distance, force }) => (
              <li key={sourceId}>
                <h3>q{sourceId}</h3>
                <dl className="measurements">
                  <dt>Distancia</dt><dd>{distance.toFixed(3)} m</dd>
                  <dt>Fx</dt><dd>{force.x.toExponential(3)} N</dd>
                  <dt>Fy</dt><dd>{force.y.toExponential(3)} N</dd>
                </dl>
              </li>
            ))}
          </ul>
          <h3>Fuerza neta</h3>
          <dl className="measurements">
            <dt>Fx total</dt><dd>{result.total.x.toExponential(4)} N</dd>
            <dt>Fy total</dt><dd>{result.total.y.toExponential(4)} N</dd>
            <dt>Magnitud</dt><dd className="net-force">{result.magnitude.toExponential(4)} N</dd>
          </dl>
        </>
      ) : (
        <p>Necesitas al menos dos cargas para calcular las fuerzas.</p>
      )}
    </section>
  );
}
