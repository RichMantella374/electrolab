# `src/main.tsx`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../src/main.tsx)

Crea la raíz React y monta la aplicación dentro del HTML.

## Contrato y relaciones

No exporta un componente propio. Importa `StrictMode`, `createRoot`, CSS global y App. Se ejecuta al cargar el módulo.

**Importaciones y cargas directas** · `react`, `react-dom/client`, [`src/index.css`](src-index-css.md), [`src/App.tsx`](src-App-tsx.md).

## Montaje de React

[Fuente, líneas 1–10](../../src/main.tsx#L1-L10)

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

El import CSS aplica estilos globales. `document.getElementById` busca un elemento y `!` asegura a TypeScript que el HTML lo provee; si no existe, la afirmación no crea un nodo ni evita el error. `createRoot(...).render` recibe JSX. StrictMode activa comprobaciones de desarrollo, entre ellas repetir algunos ciclos de montaje y limpieza de efectos.

## Ejemplo y comprobación

El listener de teclado de App se registra al montar; la limpieza del efecto resulta necesaria para evitar listeners duplicados bajo StrictMode.

## Lecturas relacionadas

- [`index.html`](index-html.md)
- [`src/index.css`](src-index-css.md)
- [`src/App.tsx`](src-App-tsx.md)
