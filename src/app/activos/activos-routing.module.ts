import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'
import { ListaActivosComponent } from './lista-activos.component'
import { DetalleActivoComponent } from './detalle-activo.component'

const routes: Routes = [
  { path: '', component: ListaActivosComponent },
  { path: 'detalle/:id', component: DetalleActivoComponent },
]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class ActivosRoutingModule {}
