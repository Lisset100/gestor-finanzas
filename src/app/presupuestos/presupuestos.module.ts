import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular'
import { PresupuestosRoutingModule } from './presupuestos-routing.module'
import { PresupuestosComponent } from './presupuestos.component'

@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, PresupuestosRoutingModule],
  declarations: [PresupuestosComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class PresupuestosModule {}
