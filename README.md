# ElectroLab =D

**Simulador interactivo de electrostática: cargas eléctricas, fuerzas y campo eléctrico.**

ElectroLab es una aplicación web educativa para construir sistemas de cargas puntuales en una o dos dimensiones, calcular las fuerzas mediante la ley de Coulomb y analizar el campo eléctrico en puntos de observación. Combina resultados numéricos, vectores y un plano cartesiano interactivo.

Proyecto final de **Mecánica y Electromagnetismo** (tercer parcial).

<h2>Capturas de las distintas vistas y herramientas del simulador</h2>

<h3>Visualización de fuerzas eléctricas en 1D y 2D</h3>

<p>
  ElectroLab permite representar sistemas de cargas eléctricas
  y analizar sus interacciones mediante la ley de Coulomb
  y el principio de superposición.
</p>

<h4>Modo 1D — Fuerzas sobre el eje X</h4>

<p>
  Representa dos cargas de signos opuestos sobre el eje X.
  Se visualiza la fuerza de atracción entre ellas,
  indicando su magnitud y sentido.
</p>

<p align="center">
  <img
    src="docs/capturas/foto1.png"
    alt="ElectroLab - Simulación de fuerzas en 1D"
    width="850"
  >
</p>

<br>

<h4>Modo 2D — Fuerzas en el plano cartesiano</h4>

<p>
  Presenta cuatro cargas distribuidas en el plano cartesiano.
  Se muestran las fuerzas individuales y la fuerza neta
  sobre la carga seleccionada, incluyendo sus componentes
  <strong>Fx y Fy</strong>, magnitud y dirección.
</p>

<p align="center">
  <img
    src="docs/capturas/foto2.png"
    alt="ElectroLab - Simulación de fuerzas en 2D"
    width="850"
  >
</p>

<br>

<p align="center">
  <em>
    Comparación de los modos 1D y 2D de ElectroLab,
    con representación de fuerzas eléctricas y resultados vectoriales.
  </em>
</p>

<br>

<h2>Demostración en video</h2>

<h3>Vista previa</h3>

<p>
  Breve recorrido por las principales funciones de ElectroLab,
  mostrando la interacción con las cargas eléctricas,
  las herramientas de visualización y los resultados.
</p>

<p align="center">
  <video width="850" controls>
    <source
      src="docs/capturas/Prev_ElectroLabwfp.mp4"
      type="video/mp4"
    >
    Tu navegador no admite la reproducción de videos.
  </video>
</p>

<br>

<h3>Demostración completa</h3>

<p>
  En el video completo se muestra el funcionamiento de ElectroLab,
  incluyendo la colocación y edición de cargas,
  el cálculo de fuerzas y campos eléctricos,
  la visualización de vectores, las herramientas de interacción
  y el guardado de experimentos.
</p>


[▶ Demostración completa en YouTube nwn](https://youtu.be/ySNlXhZfDdE?si=zmn5lUFAM6B5cO4-)

<br>

## Descargar ElectroLab

ElectroLab está disponible como aplicación de escritorio para Windows.

  🦐🦐🦐[Descargar ElectroLab para Windows](https://github.com/RichMantella374/electrolab/releases)🦐🦐🦐 

### Versión de escritorio

- **Formato:** Ejecutable `.exe`.
- **Sistema operativo:** Windows 10/11.
- **Requisitos:** Microsoft Edge WebView2.
- **Instalación:** No requiere Node.js, npm ni herramientas de desarrollo.
- **Estado:** Versión beta de prueba (funciona qwq).

Para descargarlo, abre el enlace anterior y selecciona `ElectroLab.exe` en la sección **Assets** del Release.

> **Nota:** El código fuente también está disponible en este repositorio. Para ejecutarlo mediante npm, consulta la sección de instalación.



## Funcionalidades

- **Modos 1D y 2D:** eje X o plano cartesiano XY, con coordenadas expresadas en metros.
- **Cargas puntuales:** positivas, negativas o neutras; magnitud editable en microculombios (µC) y posición editable.
- **Fuerzas eléctricas:** contribuciones individuales sobre la carga seleccionada, distancias, componentes `Fx` y `Fy`, fuerza neta, magnitud, dirección y sentido en 1D.
- **Campo eléctrico:** puntos de medición `P` editables; contribuciones de cada carga y campo total con componentes, magnitud y dirección.
- **Plano interactivo:** colocación mediante clic o arrastrando desde la paleta, movimiento de cargas y puntos, desplazamiento del fondo y zoom.
- **Visualización configurable:** vectores de fuerzas y campos, distancias, etiquetas, lados, diagonales, ángulos y configuraciones geométricas.
- **Dos apariencias:** *PhET · Claro* y *Moderno · Oscuro*, con diseño adaptable al ancho de pantalla.
- **Historial:** deshacer y rehacer hasta 100 acciones.
- **Archivos locales:** guardar y abrir experimentos JSON; exportar el plano como imagen PNG.
- **Validaciones:** números finitos, posiciones coincidentes, singularidades, integridad de archivos y restricciones de 1D.

Los cálculos se actualizan cuando cambian las cargas, sus posiciones o los puntos de medición.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| **TypeScript 6** | Lógica, tipos, validaciones y cálculos físicos |
| **React 19** | Componentes y estado de la interfaz |
| **Vite 8** | Servidor de desarrollo y compilación |
| **Canvas 2D** | Renderizado del plano cartesiano, cargas, flechas y etiquetas |
| **CSS** | Diseño adaptable, temas y estilos |
| **Node.js y npm** | Instalación, ejecución y pruebas durante el desarrollo |

El simulador se ejecuta en el navegador. **No es necesario instalar Codex, Python ni un ejecutable de Windows para utilizarlo localmente.**

## Requisitos

- Computadora con Windows, Linux o macOS.
- [Node.js](https://nodejs.org/) con npm. Vite 8 requiere **Node.js 20.19+ o 22.12+**, o una versión posterior compatible; se recomienda una versión LTS actual. Consulta los [requisitos de Vite](https://vite.dev/guide/).
- Navegador moderno con soporte de Canvas 2D, como Chrome, Edge o Firefox.
- Conexión a internet **para instalar las dependencias por primera vez**. Después, la aplicación y los archivos JSON pueden utilizarse localmente sin conexión, siempre que las dependencias ya estén instaladas.

Comprobar las herramientas:

~~~bash
node -v
npm -v
~~~

## Instalación y ejecución

### Opción A: desde un ZIP

1. Descarga el proyecto como ZIP y extráelo en una carpeta.
2. Abre una terminal (PowerShell, Símbolo del sistema o terminal de VS Code) **en la carpeta que contiene `package.json`**.
3. Ejecuta:

~~~bash
npm ci
npm run dev
~~~

4. Abre la dirección indicada por Vite, normalmente **http://localhost:5173/**.
5. Para detener el servidor, vuelve a la terminal y presiona **Ctrl+C**.

**Importante:** conserva `package-lock.json` junto a `package.json`. No necesitas copiar la carpeta `node_modules`; `npm ci` la genera a partir del archivo de bloqueo.

### Opción B: clonar desde GitHub

~~~bash
git clone https://github.com/RichMantella374/electrolab.git
cd electrolab
npm ci
npm run dev
~~~

El repositorio puede estar configurado como privado; en ese caso se necesita autorización para clonarlo o descargar el ZIP.

## Guía de uso

1. **Elegir dimensiones.** Selecciona *1D · Eje X* o *2D · Plano XY*. Al pasar a 1D, las posiciones quedan restringidas a `y = 0` y se comprueban posibles colisiones.
2. **Agregar cargas.** En la paleta, selecciona *Positiva*, *Negativa* o *Neutra* y haz clic en el plano; también puedes arrastrar el símbolo desde la paleta. Una carga nueva puede editarse en el panel de cargas para cambiar `q`, `x` y `y`.
3. **Analizar fuerzas.** Selecciona la carga de interés en el plano o en la lista. El panel *Fuerzas* mostrará las contribuciones individuales y la resultante.
4. **Medir campo eléctrico.** Selecciona *Punto P* en la paleta y coloca uno o varios puntos, o utiliza el formulario de medición. El panel *Campo eléctrico* mostrará el campo total y los aportes de cada carga.
5. **Mover elementos y explorar.** Arrastra cargas o puntos P para moverlos; arrastra el fondo para desplazar el plano. Utiliza la rueda del ratón o los botones `+` y `−` para hacer zoom.
6. **Mostrar u ocultar información.** Cambia las capas de geometría, etiquetas, distancias, vectores de fuerza, campos individuales y campo total. Alterna los temas claro y oscuro.
7. **Eliminar elementos.** Activa *Seleccionar / eliminar*: un clic selecciona una carga o un punto; otro clic sobre ese mismo elemento lo elimina. También puedes usar *Limpiar plano*.
8. **Conservar tu trabajo.** Usa *Guardar experimento* para obtener el JSON, *Abrir experimento* para recuperarlo o *Guardar PNG* para exportar la imagen del plano.

### Atajos

| Acción | Control |
| --- | --- |
| Deshacer | `Ctrl+Z` |
| Rehacer | `Ctrl+Y` o `Ctrl+Mayús+Z` |
| Acercar/alejar | Rueda del ratón sobre el plano o botones de zoom |
| Mover una carga o punto | Arrastrar el elemento |
| Desplazar el plano | Arrastrar el fondo |

Los atajos del historial no reemplazan el comportamiento normal de escritura y deshacer dentro de los campos de texto.

### Configuraciones predeterminadas

La sección *Configuraciones* permite cargar dos cargas alineadas, tres cargas alineadas, un triángulo o un cuadrado. Puedes ajustar las magnitudes de las cargas y sus coordenadas después de cargar la configuración.

## Ejemplos físicos de referencia

Los siguientes casos corresponden a la [Prueba de ElectroLab](docs/04-auditoria-1.0.md). Usa `k = 8.99 × 10^9 N·m²/C²`.

### Caso 1: dos cargas en 1D

| Elemento | Carga | Posición |
| --- | --- | --- |
| `q1` | +1 µC | (−1, 0) m |
| `q2` | −1 µC | (+1, 0) m |

Selecciona `q1` para calcular su fuerza. La separación es de 2 m; la interacción es atractiva y el resultado es:

**`Fx = +0.0022475 N`, `Fy = 0 N`** (sentido +X).

Puedes iniciar este ejemplo con *Configuraciones → Dos cargas alineadas* y una separación de 2 m.

### Caso 2: tres cargas en 2D

| Elemento | Carga | Posición |
| --- | --- | --- |
| `q1` | +1 µC | (0, 0) m |
| `q2` | +1 µC | (1, 0) m |
| `q3` | +1 µC | (0, 1) m |

La fuerza sobre `q1` tiene dos contribuciones repulsivas perpendiculares:

- `Fx = −0.00899 N`
- `Fy = −0.00899 N`
- **Magnitud ≈ 0.01271378 N; dirección = −135°**, medida desde +X.

### Caso 3: campo eléctrico en tres puntos

Coloca `q1 = +1 µC` en (−1, 0) m y `q2 = −1 µC` en (+1, 0) m, en **modo 2D**. Agrega tres puntos:

| Punto | Posición | Campo total |
| --- | --- | --- |
| `P1` | (0, 0) m | `Ex = 17980 N/C`; `Ey = 0` |
| `P2` | (0, 1) m | `Ex ≈ 6356.89 N/C`; `Ey = 0` |
| `P3` | (0, −1) m | `Ex ≈ 6356.89 N/C`; `Ey = 0` |

En los tres puntos, el campo resultante apunta hacia +X. Es posible guardar cada configuración como un archivo JSON para reutilizarla.

## Modelo físico y unidades

ElectroLab modela **cargas puntuales estáticas** mediante la ley de Coulomb y el principio de superposición. Las fuerzas y los campos se calculan sumando componentes vectoriales.

Para dos cargas, la magnitud de la fuerza es:

$$
F = k\frac{|q_1q_2|}{r^2}
$$

La magnitud del campo producido por una carga puntual es:

$$
E = k\frac{|q|}{r^2}
$$

La relación entre campo y fuerza sobre una carga de prueba es:

$$
\vec F=q\vec E
$$

| Magnitud | Unidad |
| --- | --- |
| Posición y distancia | Metro (`m`) |
| Carga ingresada | Microculombio (`µC`) |
| Carga en los cálculos | Culombio (`C`); `1 µC = 10⁻⁶ C` |
| Fuerza eléctrica | Newton (`N`) |
| Campo eléctrico | Newton por culombio (`N/C`) |
| Dirección | Grados (`°`) desde el eje +X |

Las flechas del plano utilizan escalas visuales para facilitar la lectura; **los valores físicos se consultan en los paneles numéricos**, no midiendo su longitud en píxeles.

## Guardar y abrir experimentos JSON

- **Guardar experimento** descarga `electrolab-experimento.json`.
- **Abrir experimento** valida y restaura la configuración localmente, sin enviar el archivo a un servidor.
- El formato es `electrolab-experiment`, versión **1**.
- Conserva cargas, puntos P, dimensión, geometría, selecciones válidas y contadores de identificadores.
- Las fuerzas y los campos se recalculan al abrir.
- Una importación diferente se registra como una sola acción en Deshacer/Rehacer; los archivos inválidos no alteran la escena.
- Límite: **256 KiB** por archivo, **256 cargas**, **512 puntos** y **2048 conexiones**.
- El archivo no conserva el tema, las capas visuales, el zoom ni el historial de la sesión.

Consulta la [guía completa del formato JSON](docs/03-experimentos-json.md).

## Organización del proyecto

~~~text
electrolab/
├── public/          # Recursos públicos
├── src/
│   ├── canvas/      # Dibujo, cámara, vectores y etiquetas
│   ├── components/  # Interfaz y formularios
│   ├── geometry/    # Configuraciones y relaciones geométricas
│   ├── physics/     # Ley de Coulomb y campo eléctrico
│   ├── presentation/# Formato de resultados
│   ├── simulation/  # Estado, interacción, historial y archivos JSON
│   ├── types/       # Tipos compartidos
│   └── validation/  # Validación de entradas y posiciones
├── tests/           # Pruebas automatizadas
├── docs/            # Documentación técnica y auditoría
├── package.json
└── package-lock.json
~~~

### Documentación adicional

- [Índice de documentación técnica](docs/00-indice.md)
- [Arquitectura y flujo del simulador](docs/01-arquitectura.md)
- [Guía de estudio del código](docs/02-guia-de-estudio.md)
- [Formato JSON e importación/exportación](docs/03-experimentos-json.md)
- [Auditoría y casos físicos de la versión 1.0](docs/04-auditoria-1.0.md)

Las fichas de `docs/archivos/` incluyen explicaciones de módulos individuales y referencias a la revisión documentada; verifica la revisión indicada al comparar números de línea.

## Verificación

En la auditoría documentada del **4 de diciembre de 2026**:

- `npm run test`: **47 pruebas aprobadas**, sin fallas.
- `npm run build`: compilación correcta.
- `npm run lint`: sin errores ni advertencias.
- Se comprobaron en Edge (modo automatizado) los casos físicos, el historial, la importación JSON, las interacciones principales y la exportación PNG.

**Revisiones manuales pendientes:** interacción táctil en un dispositivo físico, lector de pantalla y cambio entre monitores de distinta densidad sin redimensionar la ventana. Consulta [la auditoría](docs/04-auditoria-1.0.md) para el alcance exacto.

## Alcance y limitaciones

Este programa es una herramienta de aprendizaje. Utiliza el modelo electrostático de cargas puntuales y no simula tamaños físicos, movimiento de partículas, materiales dieléctricos, condiciones de frontera ni efectos magnéticos. No sustituye una solución analítica cuando se requiere justificar el procedimiento.

El proyecto se distribuye actualmente como **aplicación web con código fuente**. No incluye por defecto instalador de Windows ni un servicio web publicado.

## Créditos y contexto académico

- **Proyecto:** ElectroLab — Simulador de electrostática.
- **Asignatura:** Mecánica y Electromagnetismo.
- **Integrante(s):** Toriz Salinas Erick Caleb // Flores Alfallo Taddeo Tonatiuh
- **Grupo:** 2CM3
- **Propósito:** proyecto final del tercer parcial.
- **Referencia didáctica:** simulador *Cargas y Campos* de [PhET Interactive Simulations](https://phet.colorado.edu/es/simulations/charges-and-fields). ElectroLab es una implementación propia inspirada en esa experiencia, no una versión oficial de PhET.
- **Herramientas de IA empleadas:** **ChatGPT**, como apoyo para planificación, explicaciones, revisión de requisitos y documentación; **Codex**, como asistencia para desarrollo, refactorización, pruebas y auditoría. Los 

> **Note:** project done for school purposes, if you found it, hi qwq

