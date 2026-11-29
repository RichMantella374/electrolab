# `src/types/Charge.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/types/Charge.ts)

Representa una carga fuente o la carga sobre la que se calcula una fuerza. Es el contrato compartido por la física, los editores y el dibujo.

## Contrato y relaciones

Exporta únicamente el alias de tipo `Charge`. TypeScript comprueba su estructura antes de ejecutar la aplicación. En el navegador quedan objetos con cuatro números.

## Identificador y unidades

[Fuente, líneas 2–7](../../src/types/Charge.ts#L2-L7)

```ts
export type Charge = {
  id: number;
  x: number;
  y: number;
  q: number;
};
```

`id` distingue cargas aunque tengan el mismo valor. `x` e `y` son metros medidos desde el origen físico. `q` se guarda en microculombios con signo. El tipo `number` por sí solo admite infinitos y NaN, y tampoco impone un identificador único. Esas condiciones se mantienen en la lógica de edición, colocación y validación.

## Ejemplo y comprobación

El objeto de ejemplo q1 de App tiene `id = 1`, `x = −3 m`, `y = 1 m` y `q = +2 µC`. El motor lo interpreta como `2 × 10⁻⁶ C` al calcular.

## Lecturas relacionadas

- [`src/App.tsx`](src-App-tsx.md)
- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/validation/charges.ts`](src-validation-charges-ts.md)
