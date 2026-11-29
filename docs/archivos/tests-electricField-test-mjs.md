# `tests/electricField.test.mjs`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tests/electricField.test.mjs)

Verifica signos, superposición, singularidades y encaje entre fuerza y campo.

## Contrato y relaciones

Módulo ESM sin exports. Usa Node, aserciones estrictas y módulos reales de TypeScript cargados por Vite middleware. Cierra Vite con `after`. Los helpers `measure` y `close` refuerzan el contrato de éxito y tolerancia.

**Importaciones y cargas directas** · `node:test`, `node:assert/strict`, `vite`, [`src/physics/electricField.ts`](src-physics-electricField-ts.md), [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md), [`src/validation/measurements.ts`](src-validation-measurements-ts.md).

## Datos y tolerancia

[Fuente, líneas 15–34](../../tests/electricField.test.mjs#L15-L34)

```js
const positive = { id: 1, x: 0, y: 0, q: 2 };
const observation = { x: 2, y: 0 };

function measure(charges, point) {
  const result = calculateElectricField(charges, point);
  assert.ok(result.ok);
  return result;
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 1e-12 * Math.max(1, Math.abs(expected)), `${actual} != ${expected}`);
}

test('positive charge points outward with the expected magnitude and units', () => {
  const field = measure([positive], observation);
  close(field.total.x, 4495);
  assert.equal(field.total.y, 0);
  close(field.magnitude, 4495);
  assert.equal(field.direction, 0);
});
```

`positive` describe una fuente de +2 µC en origen. `measure` exige éxito antes de consultar componentes. `close` acepta la diferencia hasta 10⁻¹² × max(1, |esperado|). El primer caso exige 4495 N/C hacia +X a 2 m. En 36–66 se prueban signo contrario, suma perpendicular, neutralidad, cancelación y rechazo en fuentes incluso neutras.

## Relación entre motores

[Fuente, líneas 69–78](../../tests/electricField.test.mjs#L69-L78)

```js
test('Coulomb force on a test charge equals qE', () => {
  const sources = [positive, { id: 2, x: -1, y: 3, q: -3 }];
  for (const q of [3.5, -1.25]) {
    const target = { id: 3, x: 1.5, y: 2, q };
    const { total } = measure(sources, target);
    const contributions = sources.map(source => forceOnCharge(target, source).force);
    close(contributions.reduce((sum, force) => sum + force.x, 0), q * 1e-6 * total.x);
    close(contributions.reduce((sum, force) => sum + force.y, 0), q * 1e-6 * total.y);
  }
});
```

Se crean dos fuentes y se prueban cargas de prueba positiva y negativa. `forceOnCharge` calcula cada fuerza y la suma se contrasta por componente con `q · 10⁻⁶ · E`. Cambiar signos o conversiones rompería esta identidad.

## Invariancia de cámara y casos inválidos

[Fuente, líneas 80–96](../../tests/electricField.test.mjs#L80-L96)

```js
test('zoom changes screen positions while three measurement results stay invariant', () => {
  const points = [observation, { x: -2, y: 3 }, { x: 0, y: -2 }];
  const view = zoomViewport(DEFAULT_VIEWPORT, 450, 280, 2);
  for (const point of points) {
    const pixel = toCanvasPoint(point, view);
    assert.notDeepEqual(pixel, toCanvasPoint(point, DEFAULT_VIEWPORT));
    const samePoint = toWorldPoint(pixel, view);
    assert.deepEqual(samePoint, point);
    assert.deepEqual(measure([positive], samePoint), measure([positive], point));
  }
});

test('out-of-range fields and collisions created by projecting points to 1D are detected', () => {
  assert.deepEqual(calculateElectricField([positive], { x: 1e-200, y: 0 }), { ok: false, reason: 'range' });
  const projected = [{ id: 1, x: 2, y: 0 }, { id: 2, x: 2, y: 0 }];
  assert.match(validateMeasurements(projected, [positive]), /P2/);
});
```

Tres puntos se proyectan con otra escala y se recuperan con la inversa. La misma posición física mantiene el campo. El último caso verifica rango y duplicados producidos por la proyección a 1D.

## Ejemplo y comprobación

Con dos campos perpendiculares de 4495 N/C, la norma es aproximadamente 6356,89 N/C y el ángulo 45°. La comparación prueba componentes y magnitud, además del ángulo.

## Lecturas relacionadas

- [`src/physics/electricField.ts`](src-physics-electricField-ts.md)
- [`src/physics/coulomb.ts`](src-physics-coulomb-ts.md)
- [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md)
