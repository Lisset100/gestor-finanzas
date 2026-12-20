import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application, Dialogs, EventData } from '@nativescript/core';
import { RouterExtensions } from '@nativescript/angular';
import { PullToRefresh } from '@nativescript-community/ui-pulltorefresh';
import { filter } from 'rxjs/operators';
import { GastosService, Gasto } from '../services/gastos.service';
import { ToastService } from '../services/toast.service';
import {
  formatFrequency,
  formatLocalDate,
  formatLocalMonth,
  FrecuenciaMovimiento,
} from '../services/finance-date';

interface TextChangeEvent extends EventData {
  value: string;
}

@Component({
  standalone: false,
  selector: 'ns-lista-gastos',
  templateUrl: './lista-gastos.component.html',
  styleUrls: ['./lista-gastos.component.css'],
})
export class ListaGastosComponent implements OnInit {
  gastos: Gasto[] = [];
  totalMensual: number = 0;
  etiquetaPlataforma: string = 'Control de gastos';
  busqueda = '';
  mostrarPlaceholder = true;

  constructor(
    private gastosService: GastosService,
    private router: Router,
    private destroyRef: DestroyRef,
    private routerExtensions: RouterExtensions,
    private toastService: ToastService,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.gastosService.init();
    this.actualizarVista();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.actualizarVista());
  }

  actualizarVista(): void {
    this.gastos = this.gastosService.getGastos();
    this.totalMensual = this.gastosService.getTotalMensual();
  }

  refrescarLista(args: Event | EventData): void {
    const data = args as EventData;
    const pullRefresh = data.object as PullToRefresh;
    this.actualizarVista();

    setTimeout(() => {
      pullRefresh.refreshing = false;
      this.toastService.mostrar('Lista de gastos actualizada');
    }, 400);
  }

  actualizarBusqueda(event: Event | EventData): void {
    if (!this.esTextChangeEvent(event)) {
      return;
    }

    this.busqueda = event.value;
    this.mostrarPlaceholder = event.value.trim().length === 0;
  }

  get gastosFiltrados(): Gasto[] {
    const termino = this.normalizarTexto(this.busqueda);
    if (!termino) {
      return this.gastos;
    }

    return this.gastos.filter(gasto =>
      this.normalizarTexto(
        `${gasto.nombre} ${gasto.categoria} ${formatFrequency(gasto.frecuencia)}`,
      ).includes(termino),
    );
  }

  abrirDetalle(gasto: Gasto): void {
    this.routerExtensions.navigate(['/gastos/detalle', gasto.id]);
  }

  async onLongPressGasto(gasto: Gasto): Promise<void> {
    const opciones: Record<string, FrecuenciaMovimiento> = {
      'Cambiar a Mensual': 'mensual',
      'Cambiar a Quincenal': 'quincenal',
      'Cambiar a Semanal': 'semanal',
      'Cambiar a Una vez': 'unica',
    };

    const seleccion = await Dialogs.action({
      title: `Modificar "${gasto.nombre}"`,
      message: 'Selecciona la nueva frecuencia del gasto:',
      cancelButtonText: 'Cancelar',
      actions: Object.keys(opciones),
    });

    const nuevaFrecuencia = opciones[seleccion];
    if (!nuevaFrecuencia || nuevaFrecuencia === gasto.frecuencia) {
      return;
    }

    this.gastosService.actualizarGasto(gasto.id, {
      nombre: gasto.nombre,
      monto: gasto.monto,
      diaPago: gasto.diaPago,
      categoria: gasto.categoria,
      fecha: gasto.fecha,
      frecuencia: nuevaFrecuencia,
    });

    this.actualizarVista();
    this.toastService.mostrar(`Frecuencia cambiada a ${formatFrequency(nuevaFrecuencia)}`);
  }

  formatearFecha(fecha: string, frecuencia: FrecuenciaMovimiento): string {
    return frecuencia === 'mensual' ? formatLocalMonth(fecha) : formatLocalDate(fecha);
  }

  etiquetaFrecuencia(frecuencia: FrecuenciaMovimiento): string {
    return formatFrequency(frecuencia);
  }

  private normalizarTexto(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  private esTextChangeEvent(event: Event | EventData): event is TextChangeEvent {
    return 'value' in event && typeof event.value === 'string';
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView();
    sideDrawer.showDrawer();
  }
}