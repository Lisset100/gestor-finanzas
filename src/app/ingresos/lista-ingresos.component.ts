import { Component, DestroyRef, OnInit } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router } from '@angular/router'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { filter } from 'rxjs/operators'
import { Ingreso, IngresosService } from '../services/ingresos.service'
import {
  formatFrequency,
  formatLocalDate,
  formatLocalMonth,
  FrecuenciaMovimiento,
} from '../services/finance-date'

@Component({
  standalone: false,
  selector: 'ns-lista-ingresos',
  templateUrl: './lista-ingresos.component.html',
  styleUrls: ['./lista-ingresos.component.css'],
})
export class ListaIngresosComponent implements OnInit {
  ingresos: Ingreso[] = []
  totalMensual = 0
  etiquetaPlataforma = 'Control de ingresos'

  constructor(
    private ingresosService: IngresosService,
    private router: Router,
    private destroyRef: DestroyRef,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.ingresosService.init()
    this.actualizarVista()
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarVista())
  }

  actualizarVista(): void {
    this.ingresos = this.ingresosService.getIngresos()
    this.totalMensual = this.ingresosService.getTotalMensual()
  }

  formatearFecha(fecha: string, frecuencia: FrecuenciaMovimiento): string {
    return frecuencia === 'mensual' ? formatLocalMonth(fecha) : formatLocalDate(fecha)
  }

  etiquetaFrecuencia(frecuencia: FrecuenciaMovimiento): string {
    return formatFrequency(frecuencia)
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}