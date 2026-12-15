import { Component, DestroyRef, OnInit } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router } from '@angular/router'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { filter } from 'rxjs/operators'
import { GastosService } from '../services/gastos.service'
import { CATEGORIAS_GASTO } from '../services/gastos-categorias'
import { Presupuesto, PresupuestosService } from '../services/presupuestos.service'
import { formatMonthAndYear } from '../services/finance-date'

interface PresupuestoResumen extends Presupuesto {
  gastado: number
  disponible: number
  porcentaje: number
}

@Component({
  standalone: false,
  selector: 'ns-presupuestos',
  templateUrl: './presupuestos.component.html',
  styleUrls: ['./presupuestos.component.css'],
})
export class PresupuestosComponent implements OnInit {
  readonly otraCategoria = 'Otra categoría'

  presupuestos: PresupuestoResumen[] = []
  categoriasDisponibles: string[] = []
  categoriaSeleccionada = ''
  categoriaManual = ''
  limiteMensual = ''
  mesActual = ''
  totalPresupuestado = 0
  totalGastado = 0
  mensajeError = ''

  constructor(
    private gastosService: GastosService,
    private presupuestosService: PresupuestosService,
    private router: Router,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.actualizarVista()
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarVista())
  }

  actualizarVista(): void {
    const hoy = new Date()
    const year = hoy.getFullYear()
    const month = hoy.getMonth() + 1
    this.mesActual = formatMonthAndYear(hoy)

    const presupuestosGuardados = this.presupuestosService.getPresupuestos()
    const categoriasRegistradas = this.gastosService.getGastos().map(gasto => gasto.categoria)
    this.categoriasDisponibles = Array.from(new Set([
      ...CATEGORIAS_GASTO.filter(categoria => categoria !== this.otraCategoria),
      ...categoriasRegistradas,
      ...presupuestosGuardados.map(presupuesto => presupuesto.categoria),
      this.otraCategoria,
    ]))

    this.presupuestos = presupuestosGuardados.map(presupuesto => {
      const gastado = this.gastosService.getTotalPorCategoriaMensual(
        presupuesto.categoria,
        year,
        month,
      )
      return {
        ...presupuesto,
        gastado,
        disponible: presupuesto.limiteMensual - gastado,
        porcentaje: Math.min(gastado / presupuesto.limiteMensual * 100, 100),
      }
    })
    this.totalPresupuestado = this.presupuestos.reduce(
      (total, presupuesto) => total + presupuesto.limiteMensual,
      0,
    )
    this.totalGastado = this.presupuestos.reduce(
      (total, presupuesto) => total + presupuesto.gastado,
      0,
    )

    if (!this.categoriaSeleccionada && this.categoriasDisponibles.length > 0) {
      this.seleccionarCategoria(this.categoriasDisponibles[0])
    }
  }

  seleccionarCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria
    this.categoriaManual = ''
    this.mensajeError = ''
    const categoriaFinal = categoria === this.otraCategoria ? '' : categoria
    const existente = this.presupuestosService.getPresupuestoPorCategoria(categoriaFinal)
    this.limiteMensual = existente?.limiteMensual.toString() ?? ''
  }

  editarPresupuesto(presupuesto: Presupuesto): void {
    this.seleccionarCategoria(presupuesto.categoria)
    this.limiteMensual = presupuesto.limiteMensual.toString()
  }

  guardarPresupuesto(): void {
    const categoria = this.categoriaSeleccionada === this.otraCategoria
      ? this.categoriaManual.trim()
      : this.categoriaSeleccionada
    const limite = Number(this.limiteMensual)

    if (!categoria || !Number.isFinite(limite) || limite <= 0) {
      this.mensajeError = 'Selecciona una categoría y escribe un límite mensual mayor a cero.'
      return
    }

    this.presupuestosService.guardarPresupuesto(categoria, limite)
    this.mensajeError = ''
    this.actualizarVista()
    this.seleccionarCategoria(this.categoriaSeleccionada)
    if (this.categoriaSeleccionada === this.otraCategoria) {
      this.categoriaManual = categoria
      this.limiteMensual = limite.toString()
    }
  }

  eliminarPresupuesto(categoria: string): void {
    this.presupuestosService.eliminarPresupuesto(categoria)
    this.actualizarVista()
    const categoriaSiguiente = this.categoriasDisponibles.includes(categoria)
      ? categoria
      : this.categoriasDisponibles[0] ?? this.otraCategoria
    this.seleccionarCategoria(categoriaSiguiente)
  }

  get esCategoriaPersonalizada(): boolean {
    return this.categoriaSeleccionada === this.otraCategoria
  }

  get textoBotonGuardar(): string {
    const categoria = this.esCategoriaPersonalizada
      ? this.categoriaManual.trim()
      : this.categoriaSeleccionada
    return this.presupuestosService.getPresupuestoPorCategoria(categoria)
      ? 'Actualizar presupuesto'
      : 'Guardar presupuesto'
  }

  textoDisponible(presupuesto: PresupuestoResumen): string {
    return presupuesto.disponible >= 0
      ? `Disponible: $${presupuesto.disponible.toFixed(2)}`
      : `Excedido por: $${Math.abs(presupuesto.disponible).toFixed(2)}`
  }

  porcentajeTexto(presupuesto: PresupuestoResumen): string {
    return `${Math.round(presupuesto.gastado / presupuesto.limiteMensual * 100)}%`
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
