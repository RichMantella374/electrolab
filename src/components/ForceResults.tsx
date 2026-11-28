import Icon from './Icon';
import Chip, { ScientificValue } from './ResultChip';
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
