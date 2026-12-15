import { Component, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Activo, ActivosService } from '../services/activos.service'
import {
  firstDayOfMonth,
  FrecuenciaMovimiento,
  formatMonthAndYear,
  fromLocalDateString,
  toLocalDateString,
} from '../services/finance-date'

@Component({
  standalone: false,
  selector: 'ns-detalle-activo',
  templateUrl: './detalle-activo.component.html',
})
export class DetalleActivoComponent implements OnInit {
  readonly tipos = ['Ahorro', 'Fondo de inversión', 'Acciones', 'Otro']

  esNuevo = false
  idActual = 0
  tipo = 'Ahorro'
  nombre = ''
  montoInvertido = ''
  valorActual = ''
  fechaActualizacion = new Date()
  fechaDeposito = new Date()
  frecuencia: FrecuenciaMovimiento = 'unica'
  mensajeError = ''

  constructor(
    private route: ActivatedRoute,
    private router: RouterExtensions,
    private activosService: ActivosService,
  ) {}

  ngOnInit(): void {
    this.idActual = Number(this.route.snapshot.params.id)
    this.esNuevo = this.idActual === 0

    if (this.esNuevo) {
      this.seleccionarTipo(this.tipo)
    } else {
      const activo = this.activosService.getActivoPorId(this.idActual)
      if (activo) {
        this.cargarActivo(activo)
      }
    }
  }

  seleccionarTipo(tipo: string): void {
    this.tipo = tipo
    this.nombre = tipo === 'Otro' ? '' : tipo
    this.mensajeError = ''
  }

  seleccionarFrecuencia(frecuencia: FrecuenciaMovimiento): void {
    this.frecuencia = frecuencia
    if (frecuencia === 'mensual') {
      this.fechaDeposito = firstDayOfMonth(this.fechaDeposito)
    }
  }

  cambiarMesDeposito(cambio: number): void {
    this.fechaDeposito = new Date(
      this.fechaDeposito.getFullYear(),
      this.fechaDeposito.getMonth() + cambio,
      1,
    )
  }

  get etiquetaMesDeposito(): string {
    return formatMonthAndYear(this.fechaDeposito)
  }

  guardar(): void {
    const nombre = this.nombre.trim()
    const montoInvertido = Number(this.montoInvertido)
    const valorActual = Number(this.valorActual)

    if (
      !this.tipo ||
      !nombre ||
      !Number.isFinite(montoInvertido) ||
      montoInvertido < 0 ||
      !Number.isFinite(valorActual) ||
      valorActual < 0 ||
      (montoInvertido === 0 && valorActual === 0)
    ) {
      this.mensajeError = 'Completa el tipo, nombre y montos válidos para el activo.'
      return
    }

    const datos: Omit<Activo, 'id'> = {
      tipo: this.tipo,
      nombre,
      montoInvertido,
      valorActual,
      fechaActualizacion: toLocalDateString(this.fechaActualizacion),
      fechaDeposito: toLocalDateString(
        this.frecuencia === 'mensual'
          ? firstDayOfMonth(this.fechaDeposito)
          : this.fechaDeposito,
      ),
      frecuencia: this.frecuencia,
    }

    if (this.esNuevo) {
      this.activosService.agregarActivo(datos)
    } else {
      this.activosService.actualizarActivo(this.idActual, datos)
    }
    this.router.back()
  }

  eliminar(): void {
    this.activosService.eliminarActivo(this.idActual)
    this.router.back()
  }

  private cargarActivo(activo: Activo): void {
    this.tipo = this.tipos.includes(activo.tipo) ? activo.tipo : 'Otro'
    this.nombre = activo.nombre
    this.montoInvertido = activo.montoInvertido.toString()
    this.valorActual = activo.valorActual.toString()
    this.fechaActualizacion = fromLocalDateString(activo.fechaActualizacion)
    this.fechaDeposito = fromLocalDateString(activo.fechaDeposito)
    this.frecuencia = activo.frecuencia
  }
}
