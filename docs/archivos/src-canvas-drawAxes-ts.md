# `src/canvas/drawAxes.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawAxes.ts)

Dibuja el fondo y la referencia cartesiana que acompaña la cámara.

## Contrato y relaciones

Exporta `drawAxes(ctx,width,height,view,dimension,palette,labels)`. Dibuja sobre el contexto y encola etiquetas. Las dimensiones y el origen se expresan en unidades lógicas.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md), [`src/geometry/presets.ts`](src-geometry-presets-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md).

## Fondo y cuadrícula

[Fuente, líneas 14–43](../../src/canvas/drawAxes.ts#L14-L43)

```ts
) {
  const { originX, originY, scale } = view;
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, palette.background);
  background.addColorStop(1, palette.surface);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // Divisiones menores: un metro; cada dos metros cuando el zoom esta muy alejado.
  const stepMeters = scale < 35 ? 2 : 1;
  const step = stepMeters * scale;
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  const startX = ((originX % step) + step) % step;
  const startY = ((originY % step) + step) % step;
  for (let x = startX; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = startY; dimension === '2D' && y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

```

Se crea un gradiente vertical, se limpia el área lógica y se rellena. La separación de marcas se ajusta a un metro o a dos si la escala es inferior a 35. El módulo con corrección de signo permite recorrer líneas visibles aunque el origen quede fuera del plano. En 1D se mantienen las divisiones en X y no se genera la cuadrícula horizontal.

## Ejes y marcas numéricas

[Fuente, líneas 44–80](../../src/canvas/drawAxes.ts#L44-L80)

```ts
  ctx.strokeStyle = palette.axis;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, originY);
  ctx.lineTo(width, originY);
  if (dimension === '2D') {
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
  }
  ctx.stroke();

  function label(text: string, x: number, y: number, axis = false) {
    labels.add({ text, positions: [{ x, y }], priority: axis ? 8 : 1, size: 14, plain: !axis });
  }

  const minX = Math.ceil((0 - originX) / step);
  const maxX = Math.floor((width - originX) / step);
  for (let i = minX; i <= maxX; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originY >= 0 && originY <= height) {
      const px = originX + i * step;
      label(String(meters), px, originY + 20);
    }
  }
  const minY = Math.ceil((originY - height) / step);
  const maxY = Math.floor(originY / step);
  for (let i = minY; dimension === '2D' && i <= maxY; i++) {
    const meters = i * stepMeters;
    if (meters !== 0 && originX >= 0 && originX <= width) {
      const py = originY - i * step;
      label(String(meters), originX - 20, py + 4);
    }
  }

  label('x (m)', width - 34, originY - 17, true);
  if (dimension === '2D') label('y (m)', originX + 34, 20, true);
}
```

Se dibuja el eje X en `originY` y el eje Y en `originX` solo para 2D. Los límites de los bucles se obtienen a partir de la división visible más cercana a cada borde. Las marcas omiten cero. Las etiquetas de unidades tienen prioridad 8. El colector puede descartar marcas numéricas si obstaculizan una etiqueta de mayor prioridad.

## Ejemplo y comprobación

Con escala de 50 y origen X = 450, las líneas adyacentes del eje X quedan a 400 y 500 píxeles lógicos y representan −1 m y +1 m.

## Lecturas relacionadas

- [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
