import type { Charge } from '../types/Charge';

export type Dimension = '1D' | '2D';
export type Preset = 'pair' | 'line' | 'triangle' | 'square';
export type GeometryEdge = { from: number; to: number; kind: 'side' | 'diagonal' };
export type Configuration = { charges: Charge[]; dimension: Dimension; edges: GeometryEdge[] };

export function createConfiguration(preset: Preset, first: number, second: number): Configuration {
  const half = first / 2;
  const points = {
    pair: [[-half, 0], [half, 0]],
    line: [[-first, 0], [0, 0], [second, 0]],
    triangle: [[-half, -half], [half, -half], [0, half]],
    square: [[-half, -half], [half, -half], [half, half], [-half, half]],
  }[preset];

  const charges = points.map(([x, y], index) => ({ id: index + 1, x, y, q: index % 2 ? -1 : 1 }));
  const edges: GeometryEdge[] = charges.slice(1).map(({ id }) => ({ from: id - 1, to: id, kind: 'side' }));
  if (preset === 'triangle' || preset === 'square') {
    edges.push({ from: charges.length, to: 1, kind: 'side' });
  }
  if (preset === 'square') {
    edges.push({ from: 1, to: 3, kind: 'diagonal' }, { from: 2, to: 4, kind: 'diagonal' });
  }

  return { charges, dimension: preset === 'pair' || preset === 'line' ? '1D' : '2D', edges };
}
