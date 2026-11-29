# Historial y transacción de arrastre

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md)

```mermaid
flowchart TD
    PRESENT["Experimento presente"] --> ACT{"¿Qué tipo de operación?"}
    ACT -->|"Edición validada"| RECORD["Guardar presente anterior en past y vaciar future"]
    ACT -->|"Inicio de arrastre"| BASE["Guardar dragBase"]
    BASE --> LIVE["Actualizar present con muestras válidas"]
    LIVE --> END{"¿Cómo terminó?"}
    END -->|"Cancelar"| RESTORE["Restaurar dragBase"]
    END -->|"Soltar en la posición inicial"| KEEP["Cerrar sin agregar acción"]
    END -->|"Soltar después de mover"| ONE["Registrar dragBase como una acción"]
    ONE --> RECORD
    RECORD --> NEW["Nuevo presente"]
    PRESENT -->|"Deshacer"| UNDO["Tomar último past y anteponer presente a future"]
    PRESENT -->|"Rehacer"| REDO["Tomar primero de future y agregar presente a past"]
```

El presente provisional permite renderizar durante el movimiento. Si la última muestra es inválida, se conserva la última muestra válida. Cancelar el gesto recupera la base. Las acciones de zoom y tema se almacenan fuera de las instantáneas.

[Historial](../archivos/src-simulation-history-ts.md) · [Movimiento validado](../archivos/src-simulation-moveElement-ts.md) · [Pruebas](../archivos/tests-history-test-mjs.md)
