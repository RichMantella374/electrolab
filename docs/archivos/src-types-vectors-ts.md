# `src/types/vectors.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/types/vectors.ts)

Proporciona la estructura matemática que reutilizan posiciones, fuerzas y campos en dos dimensiones.

## Contrato y relaciones

Exporta `Vector2`, `add(a,b)` y `magnitude(v)`. El tipo describe componentes y cada llamador determina sus unidades.

## Componentes cartesianas

[Fuente, líneas 2–5](../../src/types/vectors.ts#L2-L5)

```ts
export type Vector2 = {
  x: number;
  y: number;
};
```

Un vector se describe con dos componentes con signo. Para una fuerza de (3, −4) N, el signo negativo indica sentido hacia −Y. Para una posición se puede utilizar la misma estructura numérica en metros.

## Suma por componentes

[Fuente, líneas 7–13](../../src/types/vectors.ts#L7-L13)

```ts
// Sumar dos vectores
export function add(a: Vector2, b: Vector2): Vector2 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
  };
}
```

`add` construye un objeto nuevo y conserva los argumentos. Suma X con X e Y con Y. Esta operación permite superponer aportes incluso cuando se cancelan entre sí.

## Norma euclídea

[Fuente, líneas 15–18](../../src/types/vectors.ts#L15-L18)

```ts
// Calcular la magnitud de un vector
export function magnitude(v: Vector2): number {
  return Math.hypot(v.x, v.y);
}
```

`Math.hypot` calcula √(x² + y²) con el manejo numérico incorporado de JavaScript. Conserva la unidad de las componentes y entrega un número no negativo para entradas finitas de magnitud representable.

## Ejemplo y comprobación

(3, −4) + (−3, 1) = (0, −3). La magnitud resultante es 3; sumar magnitudes por separado produciría otro valor.

## Lecturas relacionadas

- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/physics/electricField.ts`](src-physics-electricField-ts.md)
