# `src/canvas/drawForceVectors.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/canvas/drawForceVectors.ts)

Convierte fuerzas en flechas desde la carga seleccionada. Usa una escala visual proporcional para comparar aportes y resultante.

## Contrato y relaciones

Exporta `forceVectorLayout(result)` y `drawForceVectors(ctx,origin,result,palette,labels)`. `origin` ya está proyectado a píxeles lógicos. `ReturnType` reutiliza el contrato del motor.

**Importaciones y cargas directas** · [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/types/vectors.ts`](src-types-vectors-ts.md), [`src/canvas/drawCharges.ts`](src-canvas-drawCharges-ts.md), [`src/canvas/planePalette.ts`](src-canvas-planePalette-ts.md).

## Normalización y escala relativa

[Fuente, líneas 9–26](../../src/canvas/drawForceVectors.ts#L9-L26)

```ts
const MAX_LENGTH = 124;

export function forceVectorLayout(result: ReturnType<typeof calculateForces>) {
  const forces = [
    { label: 'F neta', force: result.total, net: true },
    ...result.contributions.map(({ sourceId, force }) => ({ label: `F · q${sourceId}`, force, net: false })),
  ].flatMap(({ label, force, net }) => {
    const size = magnitude(force);
    return size > 0 ? [{ label, net, size, x: force.x / size, y: -force.y / size }] : [];
  });
  const maximum = forces.reduce((largest, { size }) => Math.max(largest, size), 0);

  return forces.map((force, index) => {
    const parallel = forces.slice(0, index).filter(other => force.x * other.x + force.y * other.y > 0.98).length;
    const lane = parallel === 0 ? 0 : Math.min(16, Math.ceil(parallel / 2) * 6) * (parallel % 2 ? 1 : -1);
    return { ...force, lane, length: force.size / maximum * MAX_LENGTH };
  });
}
```

- 12–17. Se reúne la neta con los aportes. Se omiten fuerzas nulas y cada fuerza restante se divide por su magnitud. Para Y se invierte el signo al pasar a coordenadas de pantalla.
- 19. `reduce` obtiene la mayor magnitud en N.
- 22–23. Como ambos vectores son unitarios, su producto escalar es el coseno del ángulo. Si supera 0,98, se asigna una separación lateral para distinguir flechas con direcciones casi iguales.
- 24. Longitud lógica = 124 × magnitud / máximo. El máximo se usa solo para dibujar.

## Anclaje, punta y etiquetas

[Fuente, líneas 42–70](../../src/canvas/drawForceVectors.ts#L42-L70)

```ts
  for (const { x, y, lane, length, net, label } of vectors.reverse()) {
    if (length < 1) continue;
    const exit = Math.sqrt(CHARGE_HIT_RADIUS ** 2 - lane ** 2);
    const start = { x: origin.x + x * exit - y * lane, y: origin.y + y * exit + x * lane };
    const end = { x: start.x + x * length, y: start.y + y * length };
    const head = Math.min(net ? 10 : 7, length * 0.55);
    const width = head * 0.5;
    const color = net ? palette.net : palette.force;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.moveTo(end.x - x * head - y * width, end.y - y * head + x * width);
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(end.x - x * head + y * width, end.y - y * head - x * width);
    ctx.lineWidth = net ? 6 : 4;
    ctx.strokeStyle = palette.chip;
    ctx.stroke();
    ctx.lineWidth = net ? 3 : 1.75;
    ctx.strokeStyle = color;
    ctx.stroke();

    if (length >= 20 && (labels.visible(start) || labels.visible(end))) {
      labels.add({
        text: label, color, priority: net ? 5 : 2, size: net ? 17 : 15,
        vector: { origin: start, direction: { x, y } },
        positions: vectorLabelPositions(start, end, { x, y }, net || lane < 0 ? -1 : 1),
      });
    }
```

- 42–46. Se recorre en orden inverso para pintar la neta después de sus aportes. Se inicia la flecha fuera del marcador; la raíz compensa el desplazamiento lateral dentro del radio de detección.
- 47–56. La punta es una V ligada a la dirección de la flecha; su longitud se limita cuando la flecha es corta.
- 57–62. Se dibuja primero un borde grueso de contraste y después el color de la fuerza.
- 64–69. Se pide un chip solo para flechas suficientemente largas y con un extremo visible. La etiqueta de neta tiene más prioridad y tamaño.

## Ejemplo y comprobación

Si el mayor vector mide 4 mN y otro mide 1 mN, sus longitudes de dibujo son 124 y 31 píxeles lógicos. En el panel se conservan los valores originales en N.

## Lecturas relacionadas

- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/components/ForceResults.tsx`](src-components-ForceResults-tsx.md)
- [`src/canvas/canvasLabels.ts`](src-canvas-canvasLabels-ts.md)
