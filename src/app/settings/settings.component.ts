import { Component, DestroyRef, OnInit } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { filter } from 'rxjs/operators'
import { SettingsService } from '../services/settings.service'

@Component({
  standalone: false,
  selector: 'ns-settings',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  nombreUsuario = ''
  ngrokUrl = ''

  constructor(
    private settingsService: SettingsService,
    private router: Router,
    private destroyRef: DestroyRef,
    private routerExtensions: RouterExtensions,
  ) {}

  ngOnInit(): void {
    this.cargarDatos()
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.cargarDatos())
  }

  cargarDatos(): void {
    this.nombreUsuario = this.settingsService.getNombreUsuario()
    this.ngrokUrl = this.settingsService.getNgrokUrl()
  }

  irAEditar(): void {
    this.routerExtensions.navigate(['/settings/editar'])
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}