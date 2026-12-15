import { Component, DestroyRef, OnInit } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router } from '@angular/router'
import { Application, Dialogs } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { filter } from 'rxjs/operators'
import { ExportacionService } from '../services/exportacion.service'
import { GastosService } from '../services/gastos.service'
import { IngresosService } from '../services/ingresos.service'
import { formatMonthAndYear } from '../services/finance-date'

interface MesHistorial {
  etiqueta: string
  gastos: number
  ingresos: number
}

interface TotalCategoria {
  nombre: string
  total: number
}

@Component({
  standalone: false,
  selector: 'ns-reportes',
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.css'],
})
export class ReportesComponent implements OnInit {
  fechaSeleccionada = new Date()
  historial: MesHistorial[] = []
  categorias: TotalCategoria[] = []
  maximoHistorial = 1
  maximoCategoria = 1
  exportando = false

  constructor(
    private gastosService: GastosService,
    private ingresosService: IngresosService,
    private exportacionService: ExportacionService,
    private router: Router,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.actualizarReporte()
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarReporte())
  }

  get mesActual(): string {
    return formatMonthAndYear(this.fechaSeleccionada)
  }

  actualizarReporte(): void {
    this.historial = Array.from({ length: 3 }, (_, index) => {
      const fecha = new Date(
        this.fechaSeleccionada.getFullYear(),
        this.fechaSeleccionada.getMonth() - 2 + index,
        1,
      )
      const year = fecha.getFullYear()
      const month = fecha.getMonth() + 1
      return {
        etiqueta: formatMonthAndYear(fecha),
        gastos: this.gastosService.getTotalMensual(year, month),
        ingresos: this.ingresosService.getTotalMensual(year, month),
      }
    })
    this.maximoHistorial = Math.max(
      1,
      ...this.historial.flatMap(mes => [mes.gastos, mes.ingresos]),
    )

    this.categorias = Array.from(
      new Set(this.gastosService.getGastos().map(gasto => gasto.categoria)),
    )
      .map(nombre => ({
        nombre,
        total: this.gastosService.getTotalPorCategoriaMensual(
          nombre,
          this.fechaSeleccionada.getFullYear(),
          this.fechaSeleccionada.getMonth() + 1,
        ),
      }))
      .filter(categoria => categoria.total > 0)
      .sort((a, b) => b.total - a.total)
    this.maximoCategoria = Math.max(
      1,
      ...this.categorias.map(categoria => categoria.total),
    )
  }

  cambiarMes(cambio: number): void {
    this.fechaSeleccionada = new Date(
      this.fechaSeleccionada.getFullYear(),
      this.fechaSeleccionada.getMonth() + cambio,
      1,
    )
    this.actualizarReporte()
  }

  anchoBarra(valor: number, maximo: number): string {
    return `${Math.min(100, Math.max(valor > 0 ? 2 : 0, valor / maximo * 100))}%`
  }

  async exportarCsv(): Promise<void> {
    this.exportando = true
    try {
      await this.exportacionService.exportarCsv()
    } catch (error) {
      console.error('No se pudo exportar el respaldo CSV.', error)
      await Dialogs.alert({
        title: 'No se pudo exportar',
        message: 'Ocurrió un error al generar o compartir el archivo CSV.',
        okButtonText: 'Aceptar',
      })
    } finally {
      this.exportando = false
    }
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
