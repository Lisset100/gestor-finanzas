import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'

export interface Presupuesto {
  categoria: string
  limiteMensual: number
}

@Injectable({
  providedIn: 'root',
})
export class PresupuestosService {
  private readonly STORAGE_KEY = 'presupuestos_mensuales_v1'
  private presupuestos: Presupuesto[] = []

  constructor() {
    const guardados = ApplicationSettings.getString(this.STORAGE_KEY)
    if (guardados) {
      this.presupuestos = JSON.parse(guardados) as Presupuesto[]
    }
  }

  getPresupuestos(): Presupuesto[] {
    return this.presupuestos
  }

  getPresupuestoPorCategoria(categoria: string): Presupuesto | undefined {
    return this.presupuestos.find(presupuesto => presupuesto.categoria === categoria)
  }

  guardarPresupuesto(categoria: string, limiteMensual: number): void {
    const existente = this.presupuestos.find(
      presupuesto => presupuesto.categoria === categoria,
    )
    if (existente) {
      existente.limiteMensual = limiteMensual
    } else {
      this.presupuestos.push({ categoria, limiteMensual })
    }
    this.persistir()
  }

  eliminarPresupuesto(categoria: string): void {
    this.presupuestos = this.presupuestos.filter(
      presupuesto => presupuesto.categoria !== categoria,
    )
    this.persistir()
  }

  private persistir(): void {
    ApplicationSettings.setString(this.STORAGE_KEY, JSON.stringify(this.presupuestos))
  }
}
