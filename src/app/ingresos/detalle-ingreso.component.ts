import { Component, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { View } from '@nativescript/core'
import { IngresosService } from '../services/ingresos.service'
import { ToastService } from '../services/toast.service'
import {
  firstDayOfMonth,
  FrecuenciaMovimiento,
  formatMonthAndYear,
  fromLocalDateString,
  toLocalDateString,
} from '../services/finance-date'

@Component({
  standalone: false,
  selector: 'ns-detalle-ingreso',
  templateUrl: './detalle-ingreso.component.html',
})
export class DetalleIngresoComponent implements OnInit {
  esNuevo = false
  idActual = 0
  concepto = ''
  monto = ''
  mensajeError = ''
  fechaSeleccionada = new Date()
  frecuencia: FrecuenciaMovimiento = 'unica'

  constructor(
    private route: ActivatedRoute,
    private router: RouterExtensions,
    private ingresosService: IngresosService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.idActual = Number(this.route.snapshot.params.id)
    this.esNuevo = this.idActual === 0

    if (!this.esNuevo) {
      const ingreso = this.ingresosService.getIngresoPorId(this.idActual)
      if (ingreso) {
        this.concepto = ingreso.concepto
        this.monto = ingreso.monto.toString()
        this.fechaSeleccionada = fromLocalDateString(ingreso.fecha)
        this.frecuencia = ingreso.frecuencia
        if (this.frecuencia === 'mensual') {
          this.fechaSeleccionada = firstDayOfMonth(this.fechaSeleccionada)
        }
      }
    }
  }

  seleccionarFrecuencia(frecuencia: FrecuenciaMovimiento): void {
    this.frecuencia = frecuencia
    if (frecuencia === 'mensual') {
      this.fechaSeleccionada = firstDayOfMonth(this.fechaSeleccionada)
    }
  }

  cambiarMesInicio(cambio: number): void {
    this.fechaSeleccionada = new Date(
      this.fechaSeleccionada.getFullYear(),
      this.fechaSeleccionada.getMonth() + cambio,
      1,
    )
  }

  get etiquetaMesInicio(): string {
    return formatMonthAndYear(this.fechaSeleccionada)
  }

  async guardar(boton?: unknown): Promise<void> {
    const concepto = this.concepto.trim()
    const monto = Number(this.monto)

    if (!concepto || !Number.isFinite(monto) || monto <= 0) {
      this.mensajeError = 'Escribe un concepto y un monto mayor a cero.'
      await this.animarError(boton)
      return
    }

    const ingreso = {
      concepto,
      monto,
      fecha: toLocalDateString(
        this.frecuencia === 'mensual'
          ? firstDayOfMonth(this.fechaSeleccionada)
          : this.fechaSeleccionada,
      ),
      frecuencia: this.frecuencia,
    }

    await this.animarExito(boton)

    if (this.esNuevo) {
      this.ingresosService.agregarIngreso(ingreso)
      this.toastService.mostrar('Ingreso guardado correctamente')
    } else {
      this.ingresosService.actualizarIngreso(this.idActual, ingreso)
      this.toastService.mostrar('Ingreso actualizado correctamente')
    }
    this.router.back()
  }

  private async animarError(vista?: unknown): Promise<void> {
    const boton = vista as View | undefined
    if (!boton?.animate) {
      return
    }
    await boton.animate({ translate: { x: -10, y: 0 }, duration: 60 })
    await boton.animate({ translate: { x: 10, y: 0 }, duration: 60 })
    await boton.animate({ translate: { x: -6, y: 0 }, duration: 60 })
    await boton.animate({ translate: { x: 0, y: 0 }, duration: 60 })
  }

  private async animarExito(vista?: unknown): Promise<void> {
    const boton = vista as View | undefined
    if (!boton?.animate) {
      return
    }
    await boton.animate({ scale: { x: 0.94, y: 0.94 }, duration: 90 })
    await boton.animate({ scale: { x: 1, y: 1 }, duration: 90 })
  }

  eliminar(): void {
    this.ingresosService.eliminarIngreso(this.idActual)
    this.toastService.mostrar('Ingreso eliminado')
    this.router.back()
  }
}