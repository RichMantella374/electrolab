import type { Charge } from '../types/Charge';
import type { GeometryEdge } from './presets';

export type GeometryLayers = {
  connections: boolean;
  sides: boolean;
  diagonals: boolean;
  distances: boolean;
};

export function geometrySegments(
  charges: readonly Charge[],
  selected: Charge | undefined,
  edges: readonly GeometryEdge[],
  layers: GeometryLayers,
) {
  const byId = new Map(charges.map(charge => [charge.id, charge]));
  const segments = new Map<string, { start: Charge; end: Charge; kind: GeometryEdge['kind'] | 'selection'; distance: number }>();

  function add(start: Charge, end: Charge, kind: GeometryEdge['kind'] | 'selection') {
    const key = start.id < end.id ? `${start.id}:${end.id}` : `${end.id}:${start.id}`;
    segments.set(key, { start, end, kind, distance: Math.hypot(end.x - start.x, end.y - start.y) });
  }

  if (layers.connections && selected) {
    for (const charge of charges) {
      if (charge.id !== selected.id) add(selected, charge, 'selection');
    }
  }

  for (const edge of edges) {
    if (edge.kind === 'side' ? !layers.sides : !layers.diagonals) continue;
    const start = byId.get(edge.from);
    const end = byId.get(edge.to);
    if (start && end) add(start, end, edge.kind);
  }

  return [...segments.values()];
}

const decimalLength = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 3, useGrouping: false });
const scientificLength = new Intl.NumberFormat('es-MX', { notation: 'scientific', maximumFractionDigits: 3 });

export function formatLength(value: number) {
  const absolute = Math.abs(value);
  return (absolute !== 0 && (absolute < 0.001 || absolute >= 1e6) ? scientificLength : decimalLength).format(value);
}

export function vertexAngles(charges: readonly Charge[], edges: readonly GeometryEdge[]) {
  const sides = edges.filter(edge => edge.kind === 'side');
  if (sides.length < 3) return [];

  return charges.flatMap(vertex => {
    const neighbors = sides.flatMap(edge => edge.from === vertex.id ? [edge.to] : edge.to === vertex.id ? [edge.from] : []);
    if (neighbors.length !== 2) return [];
    const first = charges.find(charge => charge.id === neighbors[0]);
    const second = charges.find(charge => charge.id === neighbors[1]);
    if (!first || !second) return [];

    const a = Math.atan2(first.y - vertex.y, first.x - vertex.x);
    const b = Math.atan2(second.y - vertex.y, second.x - vertex.x);
    const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return [{ vertex, direction: a + turn / 2, degrees: Math.abs(turn * 180 / Math.PI) }];
  });
}
