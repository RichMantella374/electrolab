const integer = new Intl.NumberFormat('es-MX', { useGrouping: false });
const decimal = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 3, useGrouping: false });
const angle = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1, useGrouping: false });
const significant = new Intl.NumberFormat('es-MX', { maximumSignificantDigits: 4, useGrouping: false });
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function signed(text: string) {
  return text.replace(/^-/, '−');
}

function needsScientificNotation(value: number) {
  const absolute = Math.abs(value);
  return absolute > 0 && (absolute < 0.001 || absolute >= 1e6);
}

export function formatScientificValue(value: number) {
  if (!Number.isFinite(value)) return { number: '—' };
  if (!needsScientificNotation(value)) {
    return { number: signed(significant.format(value === 0 ? 0 : value)) };
  }

  const [coefficient, exponent] = value.toExponential(3).split('e');
  return { number: signed(decimal.format(Number(coefficient))), exponent: Number(exponent) };
}

export function formatLength(value: number) {
  if (!Number.isFinite(value)) return '—';
  if (!needsScientificNotation(value)) return signed(decimal.format(value === 0 ? 0 : value));

  const { number, exponent } = formatScientificValue(value);
  if (exponent === undefined) return number;
  const power = integer.format(exponent).replace(/[-0-9]/g, digit => digit === '-' ? '⁻' : superscripts[Number(digit)]);
  return `${number} × 10${power}`;
}

export function formatCharge(value: number) {
  return `${value > 0 ? '+' : ''}${formatLength(value)}`;
}

export function formatAngle(value: number) {
  const formatted = angle.format(value);
  return formatted === '-0' ? '0' : signed(formatted);
}

export function formatExponent(exponent: number) {
  return signed(integer.format(exponent));
}
