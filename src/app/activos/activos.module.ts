import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular'
import { ActivosRoutingModule } from './activos-routing.module'
import { ListaActivosComponent } from './lista-activos.component'
import { DetalleActivoComponent } from './detalle-activo.component'

@NgModule({
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, ActivosRoutingModule],
  declarations: [ListaActivosComponent, DetalleActivoComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class ActivosModule {}
