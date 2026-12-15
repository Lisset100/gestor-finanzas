import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular'
import { IngresosRoutingModule } from './ingresos-routing.module'
import { ListaIngresosComponent } from './lista-ingresos.component'
import { DetalleIngresoComponent } from './detalle-ingreso.component'

@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, IngresosRoutingModule],
  declarations: [ListaIngresosComponent, DetalleIngresoComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class IngresosModule {}
