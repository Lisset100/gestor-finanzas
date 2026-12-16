import { Component, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { View } from '@nativescript/core'
import { GastosService } from '../services/gastos.service'
import { ToastService } from '../services/toast.service'
import { CATEGORIAS_GASTO } from '../services/gastos-categorias'
import {
  firstDayOfMonth,
  FrecuenciaMovimiento,
  formatMonthAndYear,
  fromLocalDateString,
  toLocalDateString,
} from '../services/finance-date'

interface CategoriaGasto {
  nombre: string
  icono: string
}

@Component({
  standalone: false,
  selector: 'ns-detalle-gasto',
  templateUrl: './detalle-gasto.component.html',
  styleUrls: ['./detalle-gasto.component.css'],
})
export class DetalleGastoComponent implements OnInit {
  esNuevo = false
  idActual = 0
  categoriaAbierta = false
  busquedaCategoria = ''
  categoriaSeleccionada = 'Vivienda'
  categoriaManual = ''
  sugerencias: string[] = []
  nombre = ''
  monto = ''
  diaPago = '1'
  fechaSeleccionada = new Date()
  frecuencia: FrecuenciaMovimiento = 'mensual'
  mensajeError = ''

  private readonly iconoGenerico = 'font://\uf02b'
  readonly iconoSeleccionado = 'font://\uf00c'

  private readonly iconosPorCategoria: Record<string, string> = {
    'Vivienda': 'font://\uf015',
    'Servicios básicos': 'font://\uf0eb',
    'Alimentación': 'font://\uf2e7',
    'Transporte': 'font://\uf1b9',
    'Suscripciones': 'font://\uf2f6',
    'Internet y telefonía': 'font://\uf1eb',
    'Educación': 'font://\uf19d',
    'Salud': 'font://\uf0fa',
    'Cuidado personal': 'font://\uf5aa',
    'Ropa y compras': 'font://\uf553',
    'Mascotas': 'font://\uf6d3',
    'Entretenimiento': 'font://\uf008',
    'Finanzas': 'font://\uf53a',
    'Otra categoría': 'font://\uf067',
  }

  private readonly gastosPorCategoria: Record<string, string[]> = {
    'Vivienda': ['Renta', 'Hipoteca', 'Mantenimiento'],
    'Servicios básicos': ['Agua', 'Luz', 'Gas'],
    'Alimentación': ['Despensa', 'Restaurantes', 'Servicio a domicilio'],
    'Transporte': ['Gasolina', 'Autobús', 'Aplicaciones de movilidad'],
    'Suscripciones': ['Netflix', 'Spotify', 'Google One'],
    'Internet y telefonía': [
      'Internet de casa',
      'Plan de celular',
      'Recargas telefónicas',
      'Paquete televisión + internet',
    ],
    'Educación': ['Colegiatura', 'Cursos', 'Libros'],
    'Salud': ['Médico', 'Medicamentos', 'Dentista'],
    'Cuidado personal': ['Peluquería', 'Skincare'],
    'Ropa y compras': ['Ropa', 'Calzado', 'Electrónicos'],
    'Mascotas': ['Alimento', 'Veterinario'],
    'Entretenimiento': ['Cine', 'Conciertos', 'Viajes'],
    'Finanzas': ['Préstamos', 'Tarjetas', 'Intereses'],
  }

  categorias: CategoriaGasto[] = []

  constructor(
    private route: ActivatedRoute,
    private router: RouterExtensions,
    private gastosService: GastosService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.idActual = Number(this.route.snapshot.params.id)
    this.esNuevo = this.idActual === 0
    this.cargarCategorias()

    if (this.esNuevo) {
      this.sugerencias = this.gastosPorCategoria[this.categoriaSeleccionada] ?? []
    } else {
      const gasto = this.gastosService.getGastoPorId(this.idActual)
      if (gasto) {
        this.nombre = gasto.nombre
        this.monto = gasto.monto.toString()
        this.diaPago = gasto.diaPago.toString()
        this.fechaSeleccionada = fromLocalDateString(gasto.fecha)
        this.frecuencia = gasto.frecuencia
        if (this.frecuencia === 'mensual') {
          this.fechaSeleccionada = firstDayOfMonth(this.fechaSeleccionada)
        }

        if (CATEGORIAS_GASTO.includes(gasto.categoria)) {
          this.categoriaSeleccionada = gasto.categoria
        } else {
          this.categoriaSeleccionada = 'Otra categoría'
          this.categoriaManual = gasto.categoria
        }
        this.sugerencias = this.gastosPorCategoria[this.categoriaSeleccionada] ?? []
      }
    }
  }

  private cargarCategorias(): void {
    const nombres = [
      ...CATEGORIAS_GASTO,
      ...this.gastosService.getCategoriasPersonalizadas(),
    ]
    this.categorias = Array.from(new Set(nombres)).map(nombre => ({
      nombre,
      icono: this.iconosPorCategoria[nombre] ?? this.iconoGenerico,
    }))
  }

  get categoriasFiltradas(): CategoriaGasto[] {
    const texto = this.busquedaCategoria.trim().toLowerCase()
    if (!texto) {
      return this.categorias
    }
    return this.categorias.filter(categoria =>
      categoria.nombre.toLowerCase().includes(texto),
    )
  }

  get categoriaActual(): CategoriaGasto {
    return this.categorias.find(categoria =>
      categoria.nombre === this.categoriaSeleccionada,
    ) ?? this.categorias[this.categorias.length - 1]
  }

  get esCategoriaPersonalizada(): boolean {
    return (
      this.categoriaSeleccionada === 'Otra categoría' ||
      !CATEGORIAS_GASTO.includes(this.categoriaSeleccionada) ||
      this.sugerencias.length === 0
    )
  }

  toggleCategorias(): void {
    this.categoriaAbierta = !this.categoriaAbierta
    if (!this.categoriaAbierta) {
      this.busquedaCategoria = ''
    }
  }

  seleccionarCategoria(categoria: CategoriaGasto): void {
    this.categoriaSeleccionada = categoria.nombre
    this.categoriaAbierta = false
    this.busquedaCategoria = ''
    this.categoriaManual = ''
    this.sugerencias = this.gastosPorCategoria[categoria.nombre] ?? []
    this.mensajeError = ''
  }

  actualizarCategoriaManual(): void {
    this.mensajeError = ''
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

  seleccionarSugerencia(opcion: string): void {
    this.nombre = opcion
    this.mensajeError = ''
  }

  async guardar(boton?: unknown): Promise<void> {
    const categoria = this.categoriaSeleccionada === 'Otra categoría'
      ? this.categoriaManual.trim()
      : this.categoriaSeleccionada
    const nombre = this.nombre.trim()
    const monto = Number(this.monto)
    const diaPago = Number(this.diaPago)

    if (!categoria || !nombre || !Number.isFinite(monto) || monto <= 0) {
      this.mensajeError = 'Completa la categoría, el gasto y un monto mayor a cero.'
      await this.animarError(boton)
      return
    }
    if (
      this.frecuencia === 'mensual' &&
      (!Number.isInteger(diaPago) || diaPago < 1 || diaPago > 31)
    ) {
      this.mensajeError = 'El día de pago debe estar entre 1 y 31.'
      await this.animarError(boton)
      return
    }

    const cambios = {
      nombre,
      monto,
      diaPago: this.frecuencia === 'mensual' ? diaPago : 1,
      categoria,
      fecha: toLocalDateString(
        this.frecuencia === 'mensual'
          ? firstDayOfMonth(this.fechaSeleccionada)
          : this.fechaSeleccionada,
      ),
      frecuencia: this.frecuencia,
    }

    await this.animarExito(boton)

    if (this.esNuevo) {
      this.gastosService.agregarGasto(cambios)
      this.toastService.mostrar('Gasto guardado correctamente')
    } else {
      this.gastosService.actualizarGasto(this.idActual, cambios)
      this.toastService.mostrar('Gasto actualizado correctamente')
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
    this.gastosService.eliminarGasto(this.idActual)
    this.toastService.mostrar('Gasto eliminado')
    this.router.back()
  }
}