import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import {
  NativeScriptCommonModule,
  NativeScriptFormsModule,
  registerElement,
} from '@nativescript/angular';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';
import { GastosRoutingModule } from './gastos-routing.module';
import { ListaGastosComponent } from './lista-gastos.component';
import { DetalleGastoComponent } from './detalle-gasto.component';
import { ValidarMontoDirective } from './validar-monto.directive';

registerElement('PullToRefresh', () => PullToRefresh);

@NgModule({
  imports: [
    NativeScriptCommonModule,
    NativeScriptFormsModule,
    GastosRoutingModule,
  ],
  declarations: [
    ListaGastosComponent,
    DetalleGastoComponent,
    ValidarMontoDirective,
  ],
  schemas: [NO_ERRORS_SCHEMA],
})
export class GastosModule {}