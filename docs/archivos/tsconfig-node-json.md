# `tsconfig.node.json`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tsconfig.node.json)

Define el proyecto TypeScript de la configuración de herramientas.

## Contrato y relaciones

Configuración para `vite.config.ts` y el entorno Node. Su archivo incremental también vive en node_modules/.tmp.

## Entorno de herramientas

[Fuente, líneas 2–23](../../tsconfig.node.json#L2-L23)

```jsonc
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

Usa ES2023 y tipos Node. `nodenext` modela la resolución de módulos de Node. No genera JS desde tsc y conserva comprobaciones de uso y sintaxis. Al incluir solo vite.config.ts, no se aplican las opciones de navegador al mismo proyecto.

## Ejemplo y comprobación

El import `vite` de la configuración se valida aquí, no en el proyecto que describe el Canvas.

## Lecturas relacionadas

- [`tsconfig.json`](tsconfig-json.md)
- [`vite.config.ts`](vite-config-ts.md)
