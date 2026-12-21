import { Component } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { GoogleMap, MapReadyEvent } from '@nativescript/google-maps'

@Component({
  selector: 'ns-mapa',
  templateUrl: './mapa.component.html',
  standalone: false,
})
export class MapaComponent {
  // Coordenadas iniciales (puedes cambiarlas por las que prefieras)
  latitud = 19.4326
  longitud = -99.1332
  zoom = 14

  private mapa: GoogleMap | null = null

  constructor(private routerExtensions: RouterExtensions) {}

  onMapReady(args: MapReadyEvent): void {
    this.mapa = args.map

    // Punto 8: Agregar un marker en el mapa
    this.mapa.addMarker({
      position: {
        lat: this.latitud,
        lng: this.longitud,
      },
      title: 'Gestor de Suscripciones',
      snippet: 'Ubicación principal',
    })
  }

  regresar(): void {
    this.routerExtensions.back()
  }
}