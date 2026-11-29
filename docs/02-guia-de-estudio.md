# Guía de estudio

[Índice](00-indice.md) · [Arquitectura](01-arquitectura.md)

Lee un bloque de código a la vez. Anota los argumentos, las unidades, la salida y qué módulo consume esa salida. Para estudiar la interfaz, abre el simulador con `npm run dev` desde la raíz y experimenta con los controles. Puedes hacer todos los ejercicios en la interfaz o en papel.

## 1 · Fundamentos de TypeScript y React

Lee [Charge](archivos/src-types-Charge-ts.md), [vectores](archivos/src-types-vectors-ts.md), [el punto de observación](archivos/src-types-MeasurementPoint-ts.md) y [el editor de carga](archivos/src-components-ChargeEditor-tsx.md).

Un **tipo** describe qué estructura acepta el programa. Un **objeto** agrupa propiedades y un **arreglo** mantiene una secuencia. Los tipos TypeScript se comprueban antes de la ejecución; una validación sigue siendo necesaria para decidir si un número es finito o si un destino es válido. En React, un componente es una función que devuelve JSX. Las props transportan valores al hijo. Un **callback** permite al hijo solicitar una acción en el padre. Una función flecha como `charge => charge.id` recibe un argumento y devuelve su identificador.

- **Repaso.** ¿Qué diferencia hay entre usar `undefined`, `null` y el número 0 al procesar un texto de entrada?
- **Ejercicio.** Sigue el valor «2,5» desde `onChange` hasta `onSave`. ¿Por qué el texto se conserva mientras se escribe y solo se convierte al enviar?

## 2 · Estructura de ElectroLab

Lee [index.html](archivos/index-html.md), [main.tsx](archivos/src-main-tsx.md), [App.tsx](archivos/src-App-tsx.md) y [el diagrama general](diagramas/flujo-general.md). Empieza por estado inicial, callbacks y JSX. Deja el detalle de arrastre para el paso 5.

Distingue el estado que guarda decisiones del usuario del dato que se puede derivar de ese estado. `useState` conserva el primero. `useMemo` puede reutilizar el segundo. `useEffect` sirve para sincronizar recursos externos como un listener y `useRef` recuerda una referencia entre renders sin causar otro render.

- **Repaso.** ¿Por qué el panel y el Canvas reciben la misma fuerza neta?
- **Ejercicio.** Separa las acciones «cambiar tema», «seleccionar q1», «cambiar q1 a −2 µC» y «crear P1» entre cambios visuales y operaciones que aparecen en Deshacer.

## 3 · Motores físicos

Lee [Coulomb](archivos/src-physics-coulomb-ts.md), [campo eléctrico](archivos/src-physics-electricField-ts.md) y [validación](archivos/src-validation-charges-ts.md). Dibuja el vector d = objetivo − fuente. Convierte siempre la carga a C antes de introducir la constante K.

- **Repaso.** ¿Por qué aparece r³ al multiplicar por d, aunque la magnitud decrezca como 1/r²? ¿Qué devuelve la dirección de campo cero?
- **Ejercicio.** Con una fuente de +2 µC en (0, 0) m, calcula E en (2, 0) m. Después usa una carga de prueba de −1 µC para calcular F. Repite con la fuente negativa y compara sentidos.
- **Ejercicio.** Suma (3, 4) y (−3, 4) N. Compara la magnitud neta con la suma de magnitudes individuales.

## 4 · Geometría y Canvas

Lee [presets](archivos/src-geometry-presets-ts.md), [segmentos](archivos/src-geometry-segments-ts.md), [viewport](archivos/src-canvas-viewport-ts.md), [HiDPI](archivos/src-canvas-canvasResolution-ts.md) y [etiquetas](archivos/src-canvas-canvasLabels-ts.md). Luego compara las flechas de [fuerza](archivos/src-canvas-drawForceVectors-ts.md) y [campo](archivos/src-canvas-drawFieldMeasurements-ts.md).

`map` produce un nuevo arreglo aplicando una transformación a cada elemento. `filter` conserva los que cumplen un criterio. `reduce` reúne valores en un acumulador; en física, este acumulador empieza como el vector cero.

- **Repaso.** ¿Qué se mide en metros, qué se mide en píxeles CSS y qué en píxeles lógicos? ¿Dónde entra DPR?
- **Ejercicio.** Traza el cuadrado de lado 2 m. Calcula lado y diagonal. Con la cámara inicial, proyecta (1, 1) m y verifica por qué su Y lógica es menor que 280.
- **Ejercicio.** Si el máximo visual de campo es 100 N/C, compara la longitud de una flecha de 25 N/C con otra de 100 N/C. ¿Qué cifra debe mostrar el panel?

## 5 · Interacción y validación

Lee [Canvas](archivos/src-components-SimulationCanvas-tsx.md), [gesto de arrastre](archivos/src-canvas-pointerDrag-ts.md), [paleta](archivos/src-components-ElementPalette-tsx.md), [selección](archivos/src-simulation-selection-ts.md), [colocación](archivos/src-simulation-placement-ts.md) y [movimiento](archivos/src-simulation-moveElement-ts.md). Usa el [diagrama de coordenadas](diagramas/coordenadas-interaccion.md) para distinguir las rutas.

- **Repaso.** ¿Qué diferencia hay entre escuchar el puntero, capturarlo y determinar el elemento más cercano? ¿Por qué se conserva la posición del agarre?
- **Ejercicio.** En modo Seleccionar, pulsa q1, después P1 y luego suelta un arrastre sobre el fondo. Predice qué elemento quedará pendiente de borrar tras cada evento. Distingue la selección del candidato a borrado.
- **Ejercicio.** Intenta mover una carga a la posición exacta de un punto. Explica qué se conserva al soltar y qué recupera una cancelación del gesto.

## 6 · Historial

Lee [historial](archivos/src-simulation-history-ts.md), el bloque de arrastre de [App](archivos/src-App-tsx.md#arrastre-en-una-transacción) y el [diagrama de historial](diagramas/historial.md).

- **Repaso.** ¿Qué guarda `dragBase`? ¿Cuándo se vacía `future`? ¿Por qué los contadores y las aristas forman parte de la instantánea?
- **Ejercicio.** Coloca q1, muévela pasando por tres muestras, deshaz, rehace y vuelve a deshacer. Crea P1 en otra posición y predice las opciones disponibles. Repite Ctrl+Z mientras escribes en un input.

## 7 · Leer las pruebas

Empieza por [campo](archivos/tests-electricField-test-mjs.md), sigue con [HiDPI](archivos/tests-canvasResolution-test-mjs.md), [gestos](archivos/tests-pointerDrag-test-mjs.md), [selección](archivos/tests-selection-test-mjs.md) e [historial](archivos/tests-history-test-mjs.md).

- **Repaso.** ¿Cuándo sirve una igualdad exacta y cuándo hace falta una tolerancia? ¿Qué representa un contexto de Canvas simulado?
- **Ejercicio.** Antes de leer el cuerpo del caso `Coulomb force on a test charge equals qE`, escribe sus entradas, el cálculo esperado y un cambio que debería hacerlo fallar.
- **Ejercicio.** Diseña en papel una prueba de exportación PNG tras aumentar el DPR. Identifica qué puedes verificar solo con números y qué necesitas observar en un navegador.

## Respuestas de referencia

- El texto «2,5» se convierte en 2,5 al enviar. Cero es válido; `null` señala una entrada rechazada por el analizador.
- Para la fuente positiva del paso 3, E = (4495, 0) N/C y F = (−0,004495, 0) N. Invertir la fuente invierte ambos vectores. La suma de fuerzas del otro ejercicio es (0, 8) N, con magnitud 8 N; cada fuerza individual mide 5 N.
- Las diagonales del cuadrado miden 2√2 m. Con la cámara inicial, (1, 1) m cae en (500, 230) lógicos. La flecha de campo de 25 N/C mide 50 píxeles lógicos; el panel sigue indicando 25 N/C.
- Pulsar un elemento en modo selección prepara su borrado; pulsar otro sustituye ese candidato. El paneo cancela la preparación. Un destino inválido al arrastrar conserva la última posición válida y cancelar el gesto restaura su base.
- Un arrastre válido ocupa una sola entrada. Tras deshacer, crear P1 descarta la rama de Rehacer. Mientras el foco escribe en un campo editable, el atajo se conserva para el campo.
