# Gestor de Finanzas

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
- **Cámara y compartir (`@nativescript/camera` + `@nativescript/social-share`):** captura de fotografías, vista previa, compartir texto y compartir la imagen tomada.
- **Mapas (`@nativescript/google-maps`):** visualización de mapa interactivo con marcador (pin) de ubicación.
- **Estado con Redux:** reducer puro (`gastos.reducer.ts`) para gestionar operaciones de gastos (`AGREGAR_GASTO`, `ELIMINAR_GASTO`, `CAMBIAR_FRECUENCIA_GASTO`).

## Tecnologías

- NativeScript 9.1
- Angular 22
- TypeScript 6
- RxJS 7
- NativeScript UI SideDrawer
- `@nativescript/camera`
- `@nativescript/social-share`
- `@nativescript/google-maps`
- Jasmine, Karma y `karma-junit-reporter`
- Android y iOS

## Requisitos previos

- Node.js 22 o superior.
- NativeScript CLI (`npm install -g nativescript`).
- Android Studio y SDK 36 para Android.
- Xcode 27 o superior para iOS.
- API Key propia de Google Maps configurada en `App_Resources/Android/src/main/AndroidManifest.xml`.

## Instalación

```bash
npm install