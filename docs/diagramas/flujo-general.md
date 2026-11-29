# Arranque, estado y resultados

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md)

```mermaid
flowchart TD
    HTML["index.html y nodo root"] --> MAIN["main.tsx monta React"]
    MAIN --> APP["App.tsx"]
    APP --> EXP["Experimento presente"]
    APP --> UI["Herramientas y capas visuales"]
    EXP --> F["Coulomb para la carga seleccionada"]
    EXP --> E["Campo para cada punto P"]
    EXP --> G["Geometría por identificador"]
    F --> FP["Panel de fuerzas en N"]
    E --> EP["Panel de campo en N/C"]
    F --> CAN["Canvas 2D"]
    E --> CAN
    G --> CAN
    UI --> CAN
    CAN --> EVENTS["Clic, arrastre y colocación"]
    EVENTS --> VAL["Validaciones y actualización"]
    VAL --> EXP
```

Un resultado deriva de la escena presente. Seleccionar una carga cambia el objetivo de Coulomb; mover una carga puede cambiar fuerzas, campos y geometría al mismo tiempo. El Canvas recibe esos datos para pintar y emite eventos al coordinador.

[App.tsx](../archivos/src-App-tsx.md) · [Canvas](../archivos/src-components-SimulationCanvas-tsx.md)
