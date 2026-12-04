# Guardar y abrir experimentos JSON

[Índice](00-indice.md) · [Ficha del formato](archivos/src-simulation-experimentFile-ts.md)

En la barra superior, pulsa **Guardar experimento** para descargar `electrolab-experimento.json`. Usa **Abrir experimento** para seleccionar un archivo local. El resultado se anuncia junto a los botones. El navegador realiza la lectura y la descarga sin enviar datos a un servidor.

Una importación válida que cambia el experimento se puede deshacer con **Ctrl+Z** y rehacer con **Ctrl+Y**. Abrir el mismo experimento deja intacto el historial.

## Formato v1

```json
{
  "format": "electrolab-experiment",
  "version": 1,
  "dimension": "1D",
  "charges": [
    { "id": 1, "x": -1, "y": 0, "q": 1 },
    { "id": 2, "x": 1, "y": 0, "q": -1 }
  ],
  "points": [{ "id": 1, "x": 0, "y": 0 }],
  "edges": [{ "from": 1, "to": 2, "kind": "side" }],
  "selectedId": 1,
  "selectedPointId": 1,
  "nextChargeId": 3,
  "nextPointId": 2
}
```

Las coordenadas `x` e `y` están en metros. Las magnitudes `q` se expresan en µC y pueden ser positivas, negativas o cero. Los puntos P solo tienen posición. Las conexiones enlazan dos cargas por ID y son lados (`side`) o diagonales (`diagonal`).

Cargas y puntos tienen espacios de identificadores independientes. Cada contador debe superar el mayor ID de su lista y admitir un incremento seguro. Los campos de selección pueden omitirse o ser `null`. Si contienen un ID válido que ya no aparece en la lista correspondiente, esa selección se limpia.

El mayor contador admitido es `Number.MAX_SAFE_INTEGER - 1`. Al llegar a ese valor, ElectroLab informa que se agotaron los identificadores de ese tipo. La escena conserva su contador y sigue siendo exportable y reimportable.

La importación admite hasta **256 KiB**, **256 cargas**, **512 puntos** y **2048 conexiones**. Verifica formato, versión, tipos, valores finitos, IDs, colisiones, Y = 0 en 1D y conexiones válidas. Reutiliza las comprobaciones que detectan fuerzas y campos fuera del rango numérico. Un error conserva la escena y su historial.

El archivo contiene la configuración del experimento. Al abrirlo, ElectroLab recalcula fuerzas y campos a partir de las cargas y puntos. El tema, el zoom, las capas, el historial y los datos transitorios de arrastre pertenecen a la sesión y quedan fuera del archivo.
