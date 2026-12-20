import { Component, OnInit } from '@angular/core'
import { Application } from '@nativescript/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Activo, ActivosService } from '../services/activos.service'
import {
  formatFrequency,
  formatLocalDate,
  formatLocalMonth,
} from '../services/finance-date'

@Component({
  standalone: false,
  selector: 'ns-lista-activos',
  templateUrl: './lista-activos.component.html',
  styleUrls: ['./lista-activos.component.css'],
})
export class ListaActivosComponent implements OnInit {
  activos: Activo[] = []
  totalMensual = 0
  totalHistorico = 0

  constructor(private activosService: ActivosService) {}

  async ngOnInit(): Promise<void> {
    await this.activosService.init()
    this.actualizarVista()
  }

  actualizarVista(): void {
    this.activos = this.activosService.getActivos()
    const hoy = new Date()
    this.totalMensual = this.activosService.getTotalDepositosMensual(
      hoy.getFullYear(),
      hoy.getMonth() + 1,
    )
    this.totalHistorico = this.activosService.getTotalInvertido()
  }

  formatearFecha(fecha: string): string {
    return formatLocalDate(fecha)
  }

  etiquetaDeposito(activo: Activo): string {
    const fecha = activo.frecuencia === 'mensual'
      ? formatLocalMonth(activo.fechaDeposito)
      : formatLocalDate(activo.fechaDeposito)
    return `${formatFrequency(activo.frecuencia)} desde ${fecha}`
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}