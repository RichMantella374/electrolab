
export type Vector2 = {
  x: number;
  y: number;
};

// Sumar dos vectores
export function add(a: Vector2, b: Vector2): Vector2 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
  };
}

// Calcular la magnitud de un vector
export function magnitude(v: Vector2): number {
  return Math.hypot(v.x, v.y);
}
