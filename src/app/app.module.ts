import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { NativeScriptModule, registerElement } from '@nativescript/angular'
import { NativeScriptUISideDrawerModule } from 'nativescript-ui-sidedrawer/angular'
import { MapView } from '@nativescript/google-maps'

import { AppRoutingModule } from './app-routing.module'
import { AppComponent } from './app.component'
import { GuiasComponent } from './guias/guias.component'
import { CamaraComponent } from './camara/camara.component'
import { MapaComponent } from './mapa/mapa.component'

registerElement('MapView', () => MapView)

@NgModule({
  bootstrap: [AppComponent],
  imports: [AppRoutingModule, NativeScriptModule, NativeScriptUISideDrawerModule],
  declarations: [AppComponent, GuiasComponent, CamaraComponent, MapaComponent],
  schemas: [NO_ERRORS_SCHEMA],
})
export class AppModule {}