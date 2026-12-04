import { formatExponent, formatScientificValue } from '../presentation/numberFormat';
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

export function ScientificValue({ value, unit }: { value: number; unit: string }) {
  const { number, exponent } = formatScientificValue(value);
  return (
    <span className="quantity">
      <span>{number}{exponent !== undefined && <> × 10<sup>{formatExponent(exponent)}</sup></>}</span>
      <span>{unit}</span>
    </span>
  );
}
