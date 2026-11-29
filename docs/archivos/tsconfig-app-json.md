# `tsconfig.app.json`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../tsconfig.app.json)

Define las reglas de TypeScript para componentes y módulos que se ejecutan en navegador.

## Contrato y relaciones

Configuración sin código de ejecución. Incluye `src` y conserva datos incrementales en node_modules/.tmp.

## Destino, librerías y resolución

[Fuente, líneas 2–17](../../tsconfig.app.json#L2-L17)

```jsonc
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
```

ES2023 y DOM aportan tipos para la aplicación y Canvas. `vite/client` describe importaciones del entorno. `bundler` adopta resolución de empaquetador, `verbatimModuleSyntax` hace relevante distinguir `import type`, y JSX usa el runtime automático de React. `noEmit` deja la generación a Vite.

## Comprobaciones y alcance

[Fuente, líneas 19–26](../../tsconfig.app.json#L19-L26)

```jsonc
    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

Se comprueban locales y argumentos sin uso, estructuras eliminables y caída accidental entre casos de switch. Solo src forma parte de este proyecto.

## Ejemplo y comprobación

Usar `CanvasRenderingContext2D` funciona por la biblioteca DOM y no agrega dependencias al código producido.

## Lecturas relacionadas

- [`tsconfig.json`](tsconfig-json.md)
- [`src/components/SimulationCanvas.tsx`](src-components-SimulationCanvas-tsx.md)
