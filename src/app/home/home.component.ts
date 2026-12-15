import { Component, DestroyRef, OnInit } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router } from '@angular/router'
import { filter } from 'rxjs/operators'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, isAndroid } from '@nativescript/core'
import { GastosService } from '../services/gastos.service'
import { IngresosService } from '../services/ingresos.service'
import { ActivosService } from '../services/activos.service'
import {
  formatDayAndDate,
  formatLocalDate,
  formatMonthAndYear,
  toLocalDateString,
} from '../services/finance-date'

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  totalGastos = 0
  totalIngresos = 0
  totalDepositosActivos = 0
  balance = 0
  plataformaActual = 'Mobile'
  modoResumen: 'dia' | 'semana' | 'mes' = 'mes'
  fechaSeleccionada = new Date()

  constructor(
    private gastosService: GastosService,
    private ingresosService: IngresosService,
    private activosService: ActivosService,
    private router: Router,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    if (isAndroid) {
      this.plataformaActual = 'Android'
    }
    this.actualizarResumen()
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarResumen())
  }

  actualizarResumen(): void {
    if (this.modoResumen === 'mes') {
      const year = this.fechaSeleccionada.getFullYear()
      const month = this.fechaSeleccionada.getMonth() + 1
      this.totalGastos = this.gastosService.getTotalMensual(year, month)
      this.totalIngresos = this.ingresosService.getTotalMensual(year, month)
      this.totalDepositosActivos = this.activosService.getTotalDepositosMensual(year, month)
    } else if (this.modoResumen === 'dia') {
      this.totalGastos = this.gastosService.getTotalDiario(this.fechaSeleccionada)
      this.totalIngresos = this.ingresosService.getTotalDiario(this.fechaSeleccionada)
      this.totalDepositosActivos = this.activosService.getTotalDepositosDiario(this.fechaSeleccionada)
    } else {
      const inicioSemana = this.inicioSemana(this.fechaSeleccionada)
      this.totalGastos = 0
      this.totalIngresos = 0
      this.totalDepositosActivos = 0
      for (let dia = 0; dia < 7; dia++) {
        const fecha = new Date(
          inicioSemana.getFullYear(),
          inicioSemana.getMonth(),
          inicioSemana.getDate() + dia,
        )
        this.totalGastos += this.gastosService.getTotalDiario(fecha)
        this.totalIngresos += this.ingresosService.getTotalDiario(fecha)
        this.totalDepositosActivos += this.activosService.getTotalDepositosDiario(fecha)
      }
    }
    this.balance = this.totalIngresos - this.totalGastos - this.totalDepositosActivos
  }

  cambiarModo(modo: 'dia' | 'semana' | 'mes'): void {
    this.modoResumen = modo
    this.actualizarResumen()
  }

  cambiarPeriodo(cambio: number): void {
    const year = this.fechaSeleccionada.getFullYear()
    const month = this.fechaSeleccionada.getMonth()
    if (this.modoResumen === 'mes') {
      this.fechaSeleccionada = new Date(year, month + cambio, 1)
    } else {
      const diasPorPeriodo = this.modoResumen === 'semana' ? 7 : 1
      this.fechaSeleccionada = new Date(
        year,
        month,
        this.fechaSeleccionada.getDate() + cambio * diasPorPeriodo,
      )
    }
    this.actualizarResumen()
  }

  get etiquetaPeriodo(): string {
    if (this.modoResumen === 'mes') {
      return formatMonthAndYear(this.fechaSeleccionada)
    }

    if (this.modoResumen === 'semana') {
      const inicio = this.inicioSemana(this.fechaSeleccionada)
      const fin = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 6)
      return `${formatLocalDate(toLocalDateString(inicio))} - ${formatLocalDate(toLocalDateString(fin))}`
    }

    return formatDayAndDate(this.fechaSeleccionada)
  }

  private inicioSemana(fecha: Date): Date {
    const diferenciaLunes = (fecha.getDay() + 6) % 7
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - diferenciaLunes)
  }

  get totalActivos(): number {
    return this.activosService.getTotalActivos()
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
