# Gestor de Suscripciones

Aplicación móvil construida con **NativeScript + Angular** para administrar gastos, ingresos, activos, presupuestos y reportes financieros. Los datos se guardan localmente en el dispositivo mediante `ApplicationSettings`.

## Funcionalidades

- Resumen diario, semanal y mensual.
- Registro, edición y eliminación de gastos e ingresos.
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

## Evidencia de los requisitos del curso

| Requisito | Implementación |
| --- | --- |
| Template drawer navigation | El proyecto conserva `RadSideDrawer`, `page-router-outlet` y rutas lazy-loaded, siguiendo la estructura de `template-drawer-navigation-ng`. |
| Componentes nuevos | Se agregaron componentes para gastos, ingresos, activos, presupuestos y reportes. |
| Nuevo módulo de funcionalidad | [gastos.module.ts](src/app/gastos/gastos.module.ts) agrupa los componentes de gastos. |
| Submódulo de ruteo | [gastos-routing.module.ts](src/app/gastos/gastos-routing.module.ts) define la lista y el detalle. |
| Integración al side drawer | [app.component.html](src/app/app.component.html) incluye enlaces a todas las funcionalidades. |
| Service con inyección global | [gastos.service.ts](src/app/services/gastos.service.ts) usa `providedIn: 'root'` y se inyecta en componentes. |
| Uso de `*ngFor` | Las listas de gastos, ingresos, activos, categorías y reportes usan `*ngFor`. |
| Estilos Android/iOS | [lista-gastos.component.android.css](src/app/gastos/lista-gastos.component.android.css) y [lista-gastos.component.ios.css](src/app/gastos/lista-gastos.component.ios.css) personalizan la misma vista por plataforma. |
| Ícono personalizado | El ícono de la app está en [App_Resources/Android/src/main/res](App_Resources/Android/src/main/res) y [App_Resources/iOS/Assets.xcassets](App_Resources/iOS/Assets.xcassets). |
| Código exclusivo de Android | [home.component.ts](src/app/home/home.component.ts) usa `isAndroid` para asignar `plataformaActual = 'Android'`. |

## Coexistencia móvil y web

El proyecto cumple actualmente la parte móvil basada en Angular. **No incluye todavía una aplicación web ejecutable ni un build web compartido**, por lo que el requisito de coexistencia móvil/web no se considera completamente satisfecho.

Para completarlo, se debería agregar una aplicación Angular web separada en `web/`, compartir modelos y reglas financieras en un paquete común y mantener las vistas nativas (`.html` de NativeScript) independientes de las vistas web. Esta separación evita usar componentes NativeScript directamente en un navegador.

## Arquitectura

```text
src/app/
├── app-routing.module.ts
├── app.component.html
├── gastos/
│   ├── gastos.module.ts
│   ├── gastos-routing.module.ts
│   ├── lista-gastos.component.*
│   └── detalle-gasto.component.*
├── ingresos/
├── activos/
├── presupuestos/
├── reportes/
└── services/
```

## Persistencia

Las claves utilizadas por `ApplicationSettings` son:

- `mis_gastos_v1`
- `mis_ingresos_v1`
- `mis_activos_v1`
- `presupuestos_mensuales_v1`
- `categorias_custom_v1`

## Autor

Proyecto desarrollado como actividad práctica del curso.
