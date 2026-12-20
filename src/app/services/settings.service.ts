import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly USUARIO_KEY = 'nombre_usuario_v1'
  private readonly NGROK_URL_KEY = 'ngrok_url_v1'

  getNombreUsuario(): string {
    return ApplicationSettings.getString(this.USUARIO_KEY, 'Invitado')
  }

  setNombreUsuario(nombre: string): void {
    const limpio = nombre.trim() || 'Invitado'
    ApplicationSettings.setString(this.USUARIO_KEY, limpio)
  }

  getNgrokUrl(): string {
    return ApplicationSettings.getString(this.NGROK_URL_KEY, '')
  }

  setNgrokUrl(url: string): void {
    const limpia = url.trim().replace(/\/+$/, '')
    ApplicationSettings.setString(this.NGROK_URL_KEY, limpia)
  }
}