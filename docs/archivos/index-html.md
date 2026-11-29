# `index.html`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../index.html)

Define el documento inicial de ElectroLab y el punto de entrada que Vite procesa.

## Contrato y relaciones

HTML sin importaciones de JavaScript clásico ni exportaciones. El navegador resuelve el recurso público del favicon y carga el módulo de entrada.

## Metadatos y arranque

[Fuente, líneas 1–13](../../index.html#L1-L13)

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ElectroLab | Simulador de electrostática</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

La línea 1 activa el modo estándar. `lang=es` comunica el idioma a lectores de pantalla y herramientas. UTF-8 conserva acentos y símbolos. El viewport usa el ancho del dispositivo. El ID de la línea 10 es el nodo donde React crea la raíz; la línea 11 referencia TypeScript con JSX en el flujo de Vite.

## Ejemplo y comprobación

Abrir la URL de desarrollo sirve este HTML y después monta App en `#root`. Abrir el HTML fuente como archivo local no sustituye el servidor de módulos.

## Lecturas relacionadas

- [`src/main.tsx`](src-main-tsx.md)
- [`public/favicon.svg`](public-favicon-svg.md)
- [`vite.config.ts`](vite-config-ts.md)
