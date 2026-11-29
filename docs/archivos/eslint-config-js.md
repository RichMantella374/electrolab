# `eslint.config.js`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../eslint.config.js)

Establece reglas de análisis estático para TypeScript y React.

## Contrato y relaciones

Exporta la configuración plana de ESLint. Combina presets de JavaScript, TypeScript, Hooks y React Refresh.

**Importaciones y cargas directas** · `@eslint/js`, `globals`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `typescript-eslint`, `eslint/config`.

## Ámbito y reglas

[Fuente, líneas 8–22](../../eslint.config.js#L8-L22)

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
])
```

`globalIgnores` excluye dist. El bloque de reglas explícito selecciona ts y tsx, usa configuraciones recomendadas y declara globales de navegador. Este análisis no ejecuta gestos ni valida fórmulas; los resultados numéricos se cubren en los archivos de pruebas.

## Ejemplo y comprobación

Una variable local sin uso se puede detectar antes de que un usuario abra la página.

## Lecturas relacionadas

- [`package.json`](package-json.md)
- [`tsconfig.app.json`](tsconfig-app-json.md)
