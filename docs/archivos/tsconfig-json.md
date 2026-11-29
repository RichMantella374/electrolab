# `tsconfig.json`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tsconfig.json)

Agrupa los dos proyectos de TypeScript que revisa el modo build.

## Contrato y relaciones

No compila archivos directos. Es un documento JSON de referencias entre proyectos.

## Referencias

[Fuente, líneas 1–7](../../tsconfig.json#L1-L7)

```jsonc
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`files: []` evita un tercer conjunto de entradas. Las referencias apuntan al proyecto de aplicación y a la configuración de herramientas. `tsc -b` los procesa juntos.

## Ejemplo y comprobación

Un error de tipos en el Canvas se reporta desde el proyecto de aplicación, mientras uno en vite.config.ts corresponde al proyecto Node.

## Lecturas relacionadas

- [`tsconfig.app.json`](tsconfig-app-json.md)
- [`tsconfig.node.json`](tsconfig-node-json.md)
- [`package.json`](package-json.md)
