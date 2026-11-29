# `package.json`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../package.json)

Declara dependencias y comandos del proyecto.

## Contrato y relaciones

Manifiesto JSON de npm. `private` evita publicación accidental y `type=module` establece módulos ECMAScript para archivos JavaScript del paquete.

## Comandos

[Fuente, líneas 5–12](../../package.json#L5-L12)

```jsonc
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "node --test"
  },
```

`dev` levanta Vite. `build` ejecuta TypeScript en modo de proyectos y solo si pasa genera la aplicación con Vite. `lint` revisa el repositorio con ESLint. `preview` sirve la compilación existente. `test` usa el ejecutor de pruebas de Node.

## Entorno de app y herramientas

[Fuente, líneas 13–31](../../package.json#L13-L31)

```jsonc
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/node": "^24.19.2",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.1.2",
    "eslint": "^10.14.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.7",
    "globals": "^17.13.0",
    "typescript": "~6.0.3",
    "typescript-eslint": "^8.72.1",
    "vite": "^8.3.6"
  }
}
```

React y React DOM son dependencias de ejecución. TypeScript, Vite, tipos y reglas de ESLint son dependencias de desarrollo. Los rangos del manifiesto no son versiones exactas instaladas; npm registra la resolución concreta en package-lock.json.

## Ejemplo y comprobación

Desde la raíz, `npm run dev` sirve código de desarrollo y `npm test` ejecuta la batería. En PowerShell también está disponible `npm.cmd` cuando la política local bloquea el script npm.ps1.

## Lecturas relacionadas

- [`vite.config.ts`](vite-config-ts.md)
- [`tsconfig.json`](tsconfig-json.md)
- [`eslint.config.js`](eslint-config-js.md)
