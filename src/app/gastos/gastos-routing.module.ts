import { NgModule } from '@angular/core';
import { Routes } from '@angular/router';
import { NativeScriptRouterModule } from '@nativescript/angular';
import { ListaGastosComponent } from './lista-gastos.component';
import { DetalleGastoComponent } from './detalle-gasto.component';

const routes: Routes = [
  { path: '', component: ListaGastosComponent },
  { path: 'detalle/:id', component: DetalleGastoComponent }
];

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule]
})
export class GastosRoutingModule {}