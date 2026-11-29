# `src/canvas/drawCharges.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawCharges.ts)

Dibuja discos con signo, acentos identificativos y estados de selección o arrastre.

## Contrato y relaciones

Exporta `CHARGE_HIT_RADIUS` y `drawCharges(ctx,charges,toCanvas,palette,annotations,options)`. `ChargeOptions` contiene selección, arrastre, estilo y capas. El radio de detección es 23 unidades lógicas.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/types/Charge.ts`](src-types-Charge-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/types/chargeAppearance.ts`](src-types-chargeAppearance-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md).

## Marcadores y contornos

[Fuente, líneas 9–56](../../src/canvas/drawCharges.ts#L9-L56)

```ts
type ChargeOptions = {
  selectedId: number | undefined;
  draggingId?: number;
  rejected?: boolean;
  style: PlaneStyle;
  labels: boolean;
  magnitudes: boolean;
};

export function drawCharges(
  ctx: CanvasRenderingContext2D,
  charges: readonly Charge[],
  toCanvas: (charge: Charge) => Vector2,
  palette: PlanePalette,
  annotations: CanvasLabels,
  { selectedId, draggingId, rejected, style, labels, magnitudes }: ChargeOptions,
) {
  const modern = style === 'modern';
  const radius = 15;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const charge of charges) {
    const { x, y } = toCanvas(charge);
    annotations.reserve({ x, y }, 22);
    const { body, accent, sign } = chargeAppearance(charge);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.shadowColor = accent;
    ctx.shadowBlur = modern ? 10 : 4;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = modern ? accent : body;
    ctx.lineWidth = modern ? 1.5 : 2;
    ctx.stroke();

    const dragging = charge.id === draggingId;
    if (dragging || charge.id === selectedId) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = dragging ? (rejected ? palette.dragRejected : palette.net) : palette.text;
      ctx.lineWidth = dragging ? 3 : 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
```

Cada carga se proyecta a través del callback `toCanvas`. El centro reserva espacio para las etiquetas. `arc` dibuja el disco, cuyo color y signo vienen de `chargeAppearance`. El modo moderno amplía la sombra y usa el acento en el borde. El anillo exterior prioriza el arrastre sobre la selección y usa el color de rechazo cuando la posición propuesta es inválida. Los estilos del contexto se guardan y restauran.

## Etiqueta por capas

[Fuente, líneas 58–72](../../src/canvas/drawCharges.ts#L58-L72)

```ts
    ctx.fillText(sign, x, y + 1);

    const id = labels ? `q${charge.id}` : '';
    const value = magnitudes ? `${charge.q > 0 ? '+' : ''}${charge.q} µC` : '';
    const label = [id, value].filter(Boolean).join(' · ');
    if (label && annotations.visible({ x, y })) {
      annotations.add({
        text: label, priority: charge.id === selectedId ? 7 : 6,
        positions: [-37, 37, -56, 56].map(offset => ({ x, y: y + offset })),
      });
    }
  }

  ctx.restore();
}
```

Identificador y magnitud pueden activarse por separado. Se filtran cadenas vacías y se unen con un punto medio. Solo los centros visibles proponen candidatos por encima o debajo. La prioridad de la carga seleccionada sube de 6 a 7.

## Ejemplo y comprobación

q3 con −1 µC muestra disco azul y signo menos. Activar la capa de magnitudes produce una etiqueta como «q3 · -1 µC» con el signo de la representación numérica.

## Lecturas relacionadas

- [`src/types/chargeAppearance.ts`](src-types-chargeAppearance-ts.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
