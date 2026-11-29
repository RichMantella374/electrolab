# `public/favicon.svg`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../public/favicon.svg)

Es el icono de pestaña enlazado por el documento de entrada.

## Contrato y relaciones

Recurso estático SVG sin importaciones, callbacks ni exportaciones de módulo. Vite lo expone desde la carpeta pública.

## Composición vectorial

[Fuente, líneas 1–7](../../public/favicon.svg#L1-L7)

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="1" y="1" width="62" height="62" rx="14" fill="#101b2d" stroke="#536b86" stroke-width="2"/>
  <path d="M12 45C12 57 38 57 53 24" fill="none" stroke="#829ab4" stroke-linecap="round" stroke-width="3"/>
  <circle cx="21" cy="23" r="13" fill="#d33453"/>
  <circle cx="43" cy="39" r="13" fill="#2369d8"/>
  <path d="M15 23h12m-6-6v12m16 10h12" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="4"/>
</svg>
```

El área de diseño es 64 × 64 unidades. El rectángulo redondeado da fondo. Una curva cúbica sugiere interacción y los círculos rojo y azul representan polaridades. Los signos se trazan con comandos SVG y no requieren fuentes.

## Ejemplo y comprobación

El navegador puede escalar el mismo recurso a tamaños de pestaña pequeños; los centros y signos permanecen vectoriales.

## Lecturas relacionadas

- [`index.html`](index-html.md)
