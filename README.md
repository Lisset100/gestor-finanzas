# Gestor de Suscripciones

Aplicación móvil construida con **NativeScript + Angular** para administrar gastos, ingresos, activos, presupuestos y reportes financieros. Los datos se guardan localmente en el dispositivo mediante `ApplicationSettings`.

## Funcionalidades

- Resumen diario, semanal y mensual.
- Registro, edición y eliminación de gastos e ingresos.
- Búsqueda de gastos en un `ListView` con plantilla `FlexboxLayout`.
- Frecuencias única, diaria, semanal, quincenal y mensual.
- Categorías predefinidas y categorías personalizadas.
- Administración de activos y depósitos recurrentes.
- Presupuestos mensuales por categoría.
- Comparación de seis meses y gastos por categoría.
- Exportación de datos a CSV para compartir o abrir en una hoja de cálculo.
- Navegación mediante `RadSideDrawer`.

## Tecnologías

- NativeScript 9.1
- Angular 22
- TypeScript 6
- RxJS 7
- NativeScript UI SideDrawer
- Android y iOS

## Requisitos previos

- Node.js 22 o superior.
- NativeScript CLI (`npm install -g nativescript`).
- Android Studio y SDK 36 para Android.
- Xcode 27 o superior para iOS.

## Instalación

```bash
npm install
```

## Ejecución

Android:

```bash
ns run android
```

iOS:

```bash
ns run ios
```

## Validación

```bash
npx tsc --noEmit -p tsconfig.json
npx ngc -p tsconfig.json --noEmit
ns build android --no-hmr
```
