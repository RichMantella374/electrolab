import Icon from './Icon';
import type { IconName } from './Icon';
import type { ReactNode } from 'react';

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

export function ScientificValue({ value, digits = 3, unit }: { value: number; digits?: number; unit: string }) {
  const [coefficient, exponent] = value.toExponential(digits).split('e');
  return <>{coefficient} × 10<sup>{Number(exponent)}</sup> {unit}</>;
}
