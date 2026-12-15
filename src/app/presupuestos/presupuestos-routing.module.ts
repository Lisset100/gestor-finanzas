import { NgModule } from '@angular/core'
import { Routes } from '@angular/router'
import { NativeScriptRouterModule } from '@nativescript/angular'
import { PresupuestosComponent } from './presupuestos.component'

const routes: Routes = [{ path: '', component: PresupuestosComponent }]

@NgModule({
  imports: [NativeScriptRouterModule.forChild(routes)],
  exports: [NativeScriptRouterModule],
})
export class PresupuestosRoutingModule {}
