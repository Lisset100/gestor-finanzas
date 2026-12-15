import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptCommonModule } from '@nativescript/angular'
import { ReportesRoutingModule } from './reportes-routing.module'
import { ReportesComponent } from './reportes.component'

@NgModule({
  imports: [NativeScriptCommonModule, ReportesRoutingModule],
  declarations: [ReportesComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class ReportesModule {}
