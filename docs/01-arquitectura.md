# Arquitectura de ElectroLab

[Índice](00-indice.md) · [Guía de estudio](02-guia-de-estudio.md)

ElectroLab modela cargas puntuales en metros y microculombios. React coordina el experimento y la interfaz; TypeScript describe los contratos; Vite sirve y empaqueta los módulos; Canvas 2D pinta una proyección interactiva. La misma simulación puede verse en 1D o 2D, seguirse mediante paneles numéricos y exportarse como imagen.

## Arranque y componentes

[El documento HTML](archivos/index-html.md) aporta el nodo `#root` y carga [main.tsx](archivos/src-main-tsx.md). Este importa los estilos globales y monta [App.tsx](archivos/src-App-tsx.md) con `createRoot` dentro de `StrictMode`. React ejecuta la función del componente para construir una descripción JSX de la interfaz. El navegador presenta esa descripción y React actualiza las partes afectadas cuando cambia el estado.

App coloca los controles, la [paleta](archivos/src-components-ElementPalette-tsx.md), el [Canvas](archivos/src-components-SimulationCanvas-tsx.md), la lista y los editores. Las **props** son datos y callbacks que el padre entrega a los hijos. Un editor envía una propuesta; App decide si aceptarla. Así el Canvas y los paneles muestran la misma escena. El diseño adaptable reorganiza las columnas mediante CSS Grid según el ancho del contenedor. [Estilos de App](archivos/src-App-css.md).

[Diagrama de arranque, estado y resultados](diagramas/flujo-general.md)

## Estado y datos derivados

| Información | Propietario | Relación con Deshacer |
|---|---|---|
| Cargas, observaciones, dimensión, aristas, identificadores y selección | `history.present` en App | Se restauran junto con cada instantánea. Seleccionar por sí solo no agrega una acción. |
| Herramienta, elemento pendiente de borrar, estilo, visibilidad y aviso | Estado de App | Controlan la interfaz o la próxima acción. |
| Pan, zoom, tamaño CSS y DPR | Estado local del Canvas | Cambian la proyección, sin agregar acciones. |
| Puntero activo, offset, frame pendiente y acceso al Canvas | Refs | Son datos que sobreviven a un render sin provocarlo. |
| Resultado de fuerzas, campos y capas efectivas | Cálculos derivados | Se vuelven a calcular al cambiar sus dependencias. |

`useState` conserva datos entre renders. Un setter con función toma el último valor en cola, útil cuando hay actualizaciones próximas. `useMemo` reutiliza cálculos derivados mientras no cambien sus dependencias. `useEffect` conecta React con listeners externos y permite retirar cada listener al desmontar. `useLayoutEffect` ejecuta trabajo de medición o dibujo ligado al layout antes de la pintura. `useRef` guarda un objeto estable con una propiedad `.current`. El búfer y la cámara viven en el Canvas; el modelo de cargas y puntos vive en App. [Estado en App](archivos/src-App-tsx.md) · [Renderizado](archivos/src-components-SimulationCanvas-tsx.md)

## Fuerza, campo y geometría

- Para un objetivo y una fuente, el vector **d** va de la fuente al objetivo y tiene norma r. Coulomb aplica **F** = K·q₁·q₂·**d**/r³. Las cargas se convierten de µC a C, y la fuerza queda en N. Cada aporte entra en una suma por componentes. [Motor de Coulomb](archivos/src-physics-coulomb-ts.md)
- En un punto de observación, **E** = K·q·**d**/r³ para cada fuente y se expresa en N/C. La medición no contiene carga propia. La dirección se obtiene con `atan2(Ey, Ex)` y pasa a grados. El campo nulo tiene dirección `null`. [Motor de campo](archivos/src-physics-electricField-ts.md)
- La geometría guarda pares de identificadores y calcula distancias y ángulos con las posiciones actuales. Sus medidas son independientes de las longitudes de las flechas dibujadas. [Configuraciones](archivos/src-geometry-presets-ts.md) · [Segmentos y ángulos](archivos/src-geometry-segments-ts.md)

Por ejemplo, q1 = +2 µC en el origen produce 4495 N/C hacia +X en P = (2, 0) m. Una carga de prueba de −1 µC **en lugar** del punto de observación sentiría −0,004495 N en X por esa fuente. El simulador impide ubicar un punto P y una carga en la misma posición dentro del mismo experimento.

## De un gesto a la imagen

1. Un puntero del navegador comienza en píxeles CSS. El tamaño visible del Canvas permite convertir a unidades lógicas de un plano 900 × 560.
2. La cámara convierte ese punto a metros. Invierte el eje Y, porque en pantalla Y crece hacia abajo. La colocación desde paleta o clic se ajusta a pasos de medio metro. El arrastre dentro del plano conserva el desplazamiento de agarre y admite coordenadas continuas.
3. Una carga o P cercano se detecta por distancia al centro. A partir de 5 píxeles CSS se distingue un arrastre de un clic. Un gesto en el fondo desplaza la cámara. Al soltar un elemento, se aplica la última muestra antes de cerrar la acción.
4. App verifica duplicados, singularidades y valores no finitos. En 1D, la coordenada Y de cargas y observaciones queda en cero. Los formularios convierten texto a número antes de proponer una edición.
5. Cada cambio aceptado actualiza la escena y sus resultados. El Canvas repinta con `setTransform` a partir del búfer HiDPI y las dimensiones lógicas. Las etiquetas se colocan al final para evitar marcadores y cruces evidentes.

[Diagrama de coordenadas e interacción](diagramas/coordenadas-interaccion.md) · [Cámara](archivos/src-canvas-viewport-ts.md) · [Validación de cargas](archivos/src-validation-charges-ts.md) · [Validación de puntos](archivos/src-validation-measurements-ts.md)

## Historial y coherencia

Las operaciones del experimento pasan por un historial con `past`, `present` y `future`. Se conservan hasta 100 operaciones pasadas. Una acción nueva guarda el presente anterior y descarta la rama disponible para Rehacer. Las colecciones se actualizan construyendo copias, por lo que las instantáneas anteriores conservan sus valores. Cargar un preset o proyectar a 1D registra juntos dimensión, posiciones y aristas.

Durante un arrastre de elemento se conserva `dragBase` y se actualiza el presente provisional. Un destino inválido conserva la última posición válida; una cancelación del gesto recupera la base. Al soltar, si cambió la posición, solo se agrega la base al pasado. Un arrastre del fondo, cambiar el tema o activar capas se manejan como cambios visuales. Ctrl+Z, Ctrl+Y y Ctrl+Mayús+Z respetan los campos editables. [Implementación del historial](archivos/src-simulation-history-ts.md) · [Diagrama de historial](diagramas/historial.md)

## Pruebas y ejecución

Desde la raíz, `npm run dev` levanta el entorno de desarrollo. Vite imprime la URL efectiva. `npm run build` comprueba tipos y genera la salida; `npm run preview` sirve esa salida. `npm run lint` valida reglas estáticas y `npm test` ejecuta 29 casos en cinco archivos en la revisión documentada. En PowerShell puede usarse `npm.cmd` si el script npm.ps1 está bloqueado.

Las pruebas importan los módulos a través del servidor de Vite en modo middleware y cierran sus instancias al final. Cubren la física, transformaciones, etiquetas, selección, colocación e historial. Algunas simulan el contexto Canvas o hooks de React. Sus aserciones prueban contratos concretos; la inspección en un navegador resulta necesaria para evaluar gestos reales, contraste y legibilidad. [Inventario de pruebas](00-indice.md#pruebas) · [Comandos de npm](archivos/package-json.md)
