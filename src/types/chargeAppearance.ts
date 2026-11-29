import type { Charge } from './Charge';

const warmAccents = ['#ff8b7e', '#ff7a9a', '#ffc09f', '#ef97ac'];
const coolAccents = ['#82d9ff', '#78eed7', '#a4b9ff', '#abdcec'];

export function chargeAppearance({ id, q }: Charge) {
  if (q === 0) return { body: '#4f6070', accent: '#bdccd8', sign: '0' };
  const accents = q > 0 ? warmAccents : coolAccents;
  return {
    body: q > 0 ? '#bf2640' : '#1456bd',
    accent: accents[(id - 1) % accents.length],
    sign: q > 0 ? '+' : '−',
  };
}
