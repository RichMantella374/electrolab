# `tests/selection.test.mjs`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tests/selection.test.mjs)

Comprueba la diferencia entre seleccionar, preparar la eliminación y borrar, incluyendo una integración de los callbacks de App.

## Contrato y relaciones

Sin exports. Las pruebas de reglas cargan TypeScript vía Vite. La integración transpila módulos con TypeScript y sustituye React y React DOM por un simulador acotado de hooks y JSX para invocar props sin navegador.

**Importaciones y cargas directas** · `node:test`, `node:assert/strict`, `node:fs`, `node:path`, `typescript`, `vite`, [`src/simulation/selection.ts`](src-simulation-selection-ts.md), [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md), [`src/canvas/viewport.ts`](src-canvas-viewport-ts.md).

## Reglas por clase y herramienta

[Fuente, líneas 13–42](../../tests/selection.test.mjs#L13-L42)

```js
const point = { kind: 'point', id: 1 };
const charge = { kind: 'charge', id: 1 };

test('the first click on P1 arms it and the second removes it', () => {
  const first = elementClick('select', null, point);
  assert.deepEqual(first, { remove: false, armed: point });
  assert.deepEqual(elementClick('select', first.armed, point), { remove: true, armed: null });
});

test('an identically numbered charge and point never share a pending deletion', () => {
  const first = elementClick('select', null, point);
  const different = elementClick('select', first.armed, charge);
  assert.deepEqual(different, { remove: false, armed: charge });
  assert.deepEqual(elementClick('select', different.armed, charge), { remove: true, armed: null });
});

test('measurement and placement clicks never prepare or trigger deletion', () => {
  for (const mode of ['measure', 'place']) {
    for (const target of [point, charge]) {
      assert.deepEqual(elementClick(mode, target, target), { remove: false, armed: null });
    }
  }
});

test('a drag reaching five CSS pixels cannot follow the click path', () => {
  const start = { client: { x: 50, y: 50 }, canvas: { x: 100, y: 100 } };
  const drag = beginPointerDrag(1, start, DEFAULT_VIEWPORT, { ...point, position: { x: 1, y: 2 } });
  assert.equal(updatePointerDrag(drag, { ...start, client: { x: 55, y: 50 } }), true);
  assert.equal(updatePointerDrag(drag, start), true);
});
```

Los primeros casos verifican doble clic consecutivo, IDs iguales con clases distintas, modos que no preparan borrado y el umbral de 5 CSS px. El gesto mutado conserva la clasificación aun después de volver al inicio.

## Harness de App

[Fuente, líneas 44–86](../../tests/selection.test.mjs#L44-L86)

```js
test('App clears pending deletions on drag, list selection, tool changes and empty clicks', () => {
  const state = [];
  let slot = 0;
  const jsx = (type, props) => ({ type, props });
  const hooks = {
    useState(initial) {
      const index = slot++;
      if (!(index in state)) state[index] = typeof initial === 'function' ? initial() : initial;
      return [state[index], update => { state[index] = typeof update === 'function' ? update(state[index]) : update; }];
    },
    useMemo: callback => callback(),
    useCallback: callback => callback,
    useEffect() {},
    useRef: current => ({ current }),
  };
  const modules = new Map();
  function load(file) {
    if (modules.has(file)) return modules.get(file);
    const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
    });
    const module = { exports: {} };
    const require = id => {
      if (id === 'react') return hooks;
      if (id === 'react-dom') return { createPortal() {} };
      if (id === 'react/jsx-runtime') return { jsx, jsxs: jsx };
      if (id.endsWith('.css')) return {};
      const filename = resolve(dirname(file), id);
      return load(existsSync(filename + '.ts') ? filename + '.ts' : filename + '.tsx');
    };
    new Function('require', 'module', 'exports', outputText)(require, module, module.exports);
    modules.set(file, module.exports);
    return module.exports;
  }
  function find(node, predicate) {
    if (Array.isArray(node)) return node.map(child => find(child, predicate)).find(Boolean);
    if (node?.props) return predicate(node) ? node : find(node.props.children, predicate);
  }
  const App = load(resolve('src/App.tsx')).default;
  const render = () => { slot = 0; return App(); };
  const component = name => find(render(), node => node.type?.name === name).props;
  const canvas = () => component('SimulationCanvas');
  const fields = () => component('FieldResults');
```

El callback mantiene estado en posiciones del arreglo según orden de hooks. `transpileModule` convierte TS y JSX a CommonJS. `new Function` ejecuta ese código local con un `require` controlado para módulos reales o sustitutos. `find` recorre JSX representado como objetos para seleccionar props. Los hooks simulados omiten efectos y no reproducen las semánticas completas de React.

## Secuencias de usuario

[Fuente, líneas 87–119](../../tests/selection.test.mjs#L87-L119)

```js
  const canvasClick = element => canvas().onElementClick(element);
  const toolbar = label => find(render(), node => node.type === 'button' && node.props.className === 'select-mode' &&
    node.props.children.some(child => typeof child === 'string' && child.trim() === label)).props.onClick();

  component('ElementPalette').onChoose('point');
  canvas().onPositionClick(0, 1);
  toolbar('Seleccionar / eliminar');
  canvasClick(point);
  assert.equal(fields().selectedId, 1);
  assert.equal(fields().measurements.length, 1);
  fields().onSelect(1);
  canvasClick(point);
  canvasClick(point);
  assert.equal(fields().measurements.length, 1);
  toolbar('Seleccionar / eliminar');
  canvasClick(point);
  canvas().onDragStart(point);
  canvas().onElementMove(point, { x: 1, y: 1 });
  canvas().onDragEnd(false);
  canvasClick(point);
  assert.equal(fields().measurements.length, 1);
  assert.equal(fields().measurements[0].point.x, 1);
  canvas().onPositionClick(-5, 4);
  canvasClick(point);
  assert.equal(fields().measurements.length, 1);
  canvasClick(point);
  assert.equal(fields().measurements.length, 0);
  assert.equal(fields().selectedId, null);
  canvasClick(charge);
  assert.equal(canvas().charges.length, 3);
  canvasClick(charge);
  assert.equal(canvas().charges.length, 2);
});
```

La prueba elige la herramienta de punto, coloca P1 y verifica selección sin borrar. Tras selección de lista, modo de medición, arrastre o clic vacío, se comprueba que la eliminación requiere un nuevo par de clics. Finalmente se verifica el doble clic de carga.

## Ejemplo y comprobación

P1 y q1 pueden compartir números sin borrarse entre sí. Seleccionar P1 desde resultados cambia herramienta y cancela el candidato anterior.

## Lecturas relacionadas

- [`src/simulation/selection.ts`](src-simulation-selection-ts.md)
- [`src/App.tsx`](src-App-tsx.md)
- [`src/canvas/pointerDrag.ts`](src-canvas-pointerDrag-ts.md)
