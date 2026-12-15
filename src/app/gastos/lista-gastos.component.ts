import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application } from '@nativescript/core';
import { filter } from 'rxjs/operators';
import { GastosService, Gasto } from '../services/gastos.service';
import {
  formatFrequency,
  formatLocalDate,
  formatLocalMonth,
  FrecuenciaMovimiento
} from '../services/finance-date';

@Component({
  standalone: false,
  selector: 'ns-lista-gastos',
  templateUrl: './lista-gastos.component.html',
  styleUrls: ['./lista-gastos.component.css']
})
export class ListaGastosComponent implements OnInit {
  gastos: Gasto[] = [];
  totalMensual: number = 0;
  etiquetaPlataforma: string = 'Control de gastos';

  constructor(
    private gastosService: GastosService,
    private router: Router,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.actualizarVista();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.actualizarVista());
  }

  actualizarVista(): void {
    this.gastos = this.gastosService.getGastos();
    this.totalMensual = this.gastosService.getTotalMensual();
  }

  formatearFecha(fecha: string, frecuencia: FrecuenciaMovimiento): string {
    return frecuencia === 'mensual' ? formatLocalMonth(fecha) : formatLocalDate(fecha);
  }

  etiquetaFrecuencia(frecuencia: FrecuenciaMovimiento): string {
    return formatFrequency(frecuencia);
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView();
    sideDrawer.showDrawer();
  }
}