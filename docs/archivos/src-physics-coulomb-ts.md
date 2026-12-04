# `src/physics/coulomb.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/physics/coulomb.ts)

Calcula la fuerza electrostática ejercida por un sistema de cargas puntuales sobre una carga objetivo. Trabaja con metros, convierte µC a C y devuelve fuerzas en newtons.

## Contrato y relaciones

Exporta `ForceContribution`, `forceOnCharge(target, source)` y `calculateForces(charges, targetId)`. La primera función devuelve un aporte y puede lanzar una excepción. La segunda reúne aportes, vector total y magnitud. Las direcciones de fuerza se calculan para mostrarlas en el panel.

**Importaciones y cargas directas** · [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md).

## Constante y resultado por fuente

[Fuente, líneas 6–12](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/coulomb.ts#L6-L12)

```ts
const K = 8.99e9;

export type ForceContribution = {
  sourceId: number;
  distance: number;
  force: Vector2;
};
```

K = 8,99 × 10⁹ N·m²/C². El objeto registra el identificador de la fuente, la distancia radial en m y las componentes de la fuerza en N. `8.99e9` es la escritura científica de JavaScript.

## Desplazamiento y singularidad

[Fuente, líneas 15–29](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/coulomb.ts#L15-L29)

```ts
export function forceOnCharge(
  target: Charge,
  source: Charge
): ForceContribution {
  if (target.id === source.id) {
    throw new Error('Una carga no ejerce fuerza sobre si misma');
  }

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const r = Math.hypot(dx, dy);

  if (r === 0) {
    throw new Error('Dos cargas no pueden ocupar la misma posicion');
  }
```

- 15–18. `target` recibe la fuerza y `source` la ejerce.
- 19–21. Igualdad de identificadores significa que se intentó usar la misma carga como fuente.
- 23–24. Restar fuente de objetivo forma el vector d desde la fuente hacia el objetivo. El orden fija el sentido.
- 25. `Math.hypot(dx, dy)` calcula r = √(dx² + dy²).
- 27–29. Con r = 0 la expresión de Coulomb es singular y se lanza una excepción.

## Conversión y ecuación vectorial

[Fuente, líneas 31–45](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/coulomb.ts#L31-L45)

```ts
  // Convertir microcoulombs a coulombs
  const q1 = target.q * 1e-6;
  const q2 = source.q * 1e-6;

  const factor = (K * q1 * q2) / (r ** 3);

  return {
    sourceId: source.id,
    distance: r,
    force: {
      x: factor * dx,
      y: factor * dy,
    },
  };
}
```

- 32–33. Multiplicar por 10⁻⁶ convierte µC en C.
- 35. El factor es K·q₁·q₂/r³. El cubo incluye la normalización del vector d; en la magnitud final queda la ley 1/r².
- 38–43. Se multiplica el factor por dx y dy. Producto positivo da repulsión en el sentido de d; producto negativo invierte el sentido y da atracción. Si una carga es neutra y las posiciones son válidas, el aporte es cero.

## Superposición de aportes

[Fuente, líneas 48–72](https://github.com/RichMantella374/electrolab/blob/01589ca59a99b17ae43298c0c674c4ef28b92718/src/physics/coulomb.ts#L48-L72)

```ts
export function calculateForces(
  charges: Charge[],
  targetId: number
) {
  const target = charges.find(c => c.id === targetId);

  if (!target) {
    throw new Error('No se encontro la carga seleccionada');
  }

  const contributions = charges
    .filter(c => c.id !== targetId)
    .map(source => forceOnCharge(target, source));

  const total = contributions.reduce(
    (sum, item) => add(sum, item.force),
    { x: 0, y: 0 } as Vector2
  );

  return {
    contributions,
    total,
    magnitude: magnitude(total),
  };
}
```

Las líneas 52–56 localizan el objetivo por ID y lanzan si falta. En 58–60, `filter` descarta la propia carga y `map` calcula un aporte por fuente. En 62–65, `reduce` empieza en (0, 0) y suma los vectores con `add`. Las líneas 67–71 calculan la norma del vector total. Con una sola carga válida la función devuelve lista vacía y total cero; App reserva el panel de resultados para dos o más. La validación de configuración llama también al motor para detectar resultados no finitos.

## Ejemplo y comprobación

Con objetivo de +2 µC en (0, 0) y fuente de −1 µC en (2, 0), d = (−2, 0) m y r = 2 m. Resulta `Fx = +0,004495 N`, `Fy = 0 N`. La fuerza apunta hacia la fuente. Cambiar la fuente a +1 µC invierte el signo de Fx.

## Auditoría de la versión 1.0

La implementación actual verifica primero la singularidad y devuelve un vector cero cuando una de las cargas es neutra. Para las demás cargas, conserva el cálculo directo cuando el producto, el cubo de la distancia y los factores intermedios están en el rango normal de doble precisión. En el extremo del rango, evalúa cada componente con logaritmos de base 2 sobre las magnitudes y recupera el signo. La ecuación y las unidades son las mismas. [Implementación actual](../../src/physics/coulomb.ts) · [Cálculo de componentes](../../src/physics/radialComponent.ts)

## Lecturas relacionadas

- [`src/types/vectors.ts`](src-types-vectors-ts.md)
- [`src/validation/charges.ts`](src-validation-charges-ts.md)
- [`src/components/ForceResults.tsx`](src-components-ForceResults-tsx.md)
- [`tests/electricField.test.mjs`](tests-electricField-test-mjs.md)
