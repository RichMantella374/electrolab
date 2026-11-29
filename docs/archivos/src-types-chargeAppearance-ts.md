# `src/types/chargeAppearance.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/types/chargeAppearance.ts)

Centraliza los colores de identificación y el símbolo de cada carga para que la lista y el Canvas sean coherentes.

## Contrato y relaciones

Exporta `chargeAppearance(charge)`, que devuelve `{body, accent, sign}`. La función usa `id` y `q` mediante destructuración del objeto.

**Importaciones y cargas directas** · [`src/types/Charge.ts`](src-types-Charge-ts.md).

## Paletas y clasificación por signo

[Fuente, líneas 3–14](../../src/types/chargeAppearance.ts#L3-L14)

```ts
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
```

Las líneas 3–4 preparan cuatro acentos cálidos y cuatro fríos. La línea 7 resuelve primero el caso neutro. La línea 8 elige una familia por signo. El módulo de la línea 11 recicla acentos y empieza en el primer color cuando el identificador es 1. El signo y el color principal dependen de la polaridad, y el acento permite distinguir cargas de la misma clase.

## Ejemplo y comprobación

q2 negativa usa el segundo acento frío y el mismo azul de fondo que otras cargas negativas. Una edición de −1 a 0 cambia el dibujo a gris con «0».

## Lecturas relacionadas

- [`src/canvas/drawCharges.ts`](src-canvas-drawCharges-ts.md)
- [`src/App.tsx`](src-App-tsx.md)
