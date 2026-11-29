# Coordenadas, clic y arrastre

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md)

```mermaid
flowchart TD
    P["Puntero en píxeles CSS de cliente"] --> R["Rectángulo visible del Canvas"]
    R --> L["clientToPlane · unidades lógicas 900 × 560"]
    L --> H{"¿Qué acción se inició?"}
    H -->|"Clic libre o soltar desde paleta"| M["Cámara inversa y ajuste a medios metros"]
    H -->|"Arrastre de carga o punto"| D["Restar offset inicial y aplicar cámara inversa"]
    H -->|"Arrastre del fondo"| B["Actualizar el origen de la cámara"]
    H -->|"Clic en marcador"| S["Seleccionar o preparar eliminación"]
    M --> W["Posición en metros y restricción 1D"]
    D --> W
    W --> V{"¿Posición válida?"}
    V -->|"Sí"| A["Actualizar estado físico"]
    V -->|"No"| N["Conservar el estado anterior"]
    A --> L2["toCanvasPoint · coordenadas lógicas"]
    B --> L2
    L2 --> T["setTransform · píxeles del búfer HiDPI"]
```

La escala de la cámara transforma metros y unidades lógicas. DPR interviene cuando se fija el búfer gráfico. El arrastre del fondo modifica el origen de pantalla, y ninguna de esas dos operaciones cambia los metros almacenados de una carga.

[Conversión de cliente](../archivos/src-canvas-canvasResolution-ts.md) · [Viewport](../archivos/src-canvas-viewport-ts.md) · [Gesto](../archivos/src-canvas-pointerDrag-ts.md)
