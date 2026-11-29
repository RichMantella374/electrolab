# `vite.config.ts`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../vite.config.ts)

Registra el plugin de React en el servidor y compilador de Vite.

## Contrato y relaciones

Exporta por defecto el objeto retornado por `defineConfig`. Importa la fábrica del plugin y la función de configuración.

**Importaciones y cargas directas** · `@vitejs/plugin-react`, `vite`.

## Plugin de la aplicación

[Fuente, líneas 1–7](../../vite.config.ts#L1-L7)

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
```

El arreglo `plugins` se construye con `react()`. Integra JSX y el flujo de React en desarrollo. Las pruebas también crean instancias de Vite para cargar módulos de TypeScript. Este archivo no configura la simulación ni contiene sus escalas.

## Ejemplo y comprobación

El primer paso del script build comprueba TypeScript; el segundo usa esta configuración para procesar la entrada HTML y sus módulos.

## Lecturas relacionadas

- [`package.json`](package-json.md)
- [`index.html`](index-html.md)
- [`tsconfig.node.json`](tsconfig-node-json.md)
