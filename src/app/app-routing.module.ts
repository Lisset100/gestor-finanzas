import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'
import { GuiasComponent } from './guias/guias.component'
import { CamaraComponent } from './camara/camara.component'
import { MapaComponent } from './mapa/mapa.component'

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'home',
    loadChildren: () => import('~/app/home/home.module').then((m) => m.HomeModule),
  },
  {
    path: 'gastos',
    loadChildren: () => import('~/app/gastos/gastos.module').then((m) => m.GastosModule),
  },
  {
    path: 'ingresos',
    loadChildren: () => import('~/app/ingresos/ingresos.module').then((m) => m.IngresosModule),
  },
  {
    path: 'activos',
    loadChildren: () => import('~/app/activos/activos.module').then((m) => m.ActivosModule),
  },
  {
    path: 'presupuestos',
    loadChildren: () => import('~/app/presupuestos/presupuestos.module').then((m) => m.PresupuestosModule),
  },
  {
    path: 'reportes',
    loadChildren: () => import('~/app/reportes/reportes.module').then((m) => m.ReportesModule),
  },
  {
    path: 'settings',
    loadChildren: () => import('~/app/settings/settings.module').then((m) => m.SettingsModule),
  },
  { path: 'guias', component: GuiasComponent },
  { path: 'camara', component: CamaraComponent },
  { path: 'mapa', component: MapaComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forRoot(routes)],
  exports: [NativeScriptRouterModule],
})
export class AppRoutingModule {}