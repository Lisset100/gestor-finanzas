import { Component, OnInit } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { SettingsService } from '../services/settings.service'
import { ToastService } from '../services/toast.service'

@Component({
  standalone: false,
  selector: 'ns-editar-usuario',
  templateUrl: './editar-usuario.component.html',
})
export class EditarUsuarioComponent implements OnInit {
  nombreUsuario = ''
  ngrokUrl = ''
  mensajeError = ''

  constructor(
    private settingsService: SettingsService,
    private routerExtensions: RouterExtensions,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.nombreUsuario = this.settingsService.getNombreUsuario()
    this.ngrokUrl = this.settingsService.getNgrokUrl()
  }

  guardar(): void {
    const nombre = this.nombreUsuario.trim()
    if (!nombre) {
      this.mensajeError = 'El nombre de usuario no puede estar vacío.'
      return
    }

    const url = this.ngrokUrl.trim()
    if (url && !/^https?:\/\/.+/i.test(url)) {
      this.mensajeError = 'La URL debe iniciar con http:// o https://'
      return
    }

    this.settingsService.setNombreUsuario(nombre)
    this.settingsService.setNgrokUrl(url)
    this.toastService.mostrar('Ajustes guardados correctamente')
    this.routerExtensions.back()
  }
}