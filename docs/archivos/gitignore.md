# `.gitignore`

[Índice](../00-indice.md) · [Arquitectura](../01-arquitectura.md) · [Archivo original](../../.gitignore)

Reduce cambios accidentales al excluir salidas generadas, logs y archivos locales.

## Contrato y relaciones

Reglas para Git, sin código en ejecución ni exportaciones.

## Exclusiones y excepción

[Fuente, líneas 1–24](../../.gitignore#L1-L24)

```text
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
```

Los patrones de logs y archivos de herramientas se aplican de forma independiente. `node_modules`, `dist` y `dist-ssr` quedan fuera de archivos nuevos rastreables. La negación con `!` permite conservar el archivo de extensiones de VS Code aunque se ignoren otros archivos de esa carpeta.

## Ejemplo y comprobación

Tras compilar, un `dist` nuevo no aparece como fuente a documentar. Estas reglas no retiran automáticamente archivos que Git ya rastrea.

## Lecturas relacionadas

- [`package.json`](package-json.md)
