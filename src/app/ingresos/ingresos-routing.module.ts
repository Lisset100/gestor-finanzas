import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'
import { ListaIngresosComponent } from './lista-ingresos.component'
import { DetalleIngresoComponent } from './detalle-ingreso.component'

const routes: Routes = [
  { path: '', component: ListaIngresosComponent },
  { path: 'detalle/:id', component: DetalleIngresoComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class IngresosRoutingModule {}
