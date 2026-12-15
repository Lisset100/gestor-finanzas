import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import {
  FrecuenciaMovimiento,
  monthlyOccurrences,
  occursOnDate,
  toLocalDateString,
} from './finance-date'

export interface Ingreso {
  id: number
  concepto: string
  monto: number
  fecha: string
  frecuencia: FrecuenciaMovimiento
}

interface IngresoGuardado extends Omit<Ingreso, 'fecha' | 'frecuencia'> {
  fecha?: string
  frecuencia?: FrecuenciaMovimiento
  recurrenteMensual?: boolean
}

@Injectable({
  providedIn: 'root',
})
export class IngresosService {
  private readonly STORAGE_KEY = 'mis_ingresos_v1'
  private readonly SAMPLE_INITIALIZED_KEY = 'mis_ingresos_ejemplo_inicializado_v1'
  private ingresos: Ingreso[] = []

  constructor() {
    this.cargarDatos()
  }

  private cargarDatos(): void {
    const guardados = ApplicationSettings.getString(this.STORAGE_KEY)
    const hoy = toLocalDateString(new Date())
    if (guardados) {
      const ingresosGuardados = JSON.parse(guardados) as IngresoGuardado[]
      let datosActualizados = false
      this.ingresos = ingresosGuardados.map(ingreso => {
        if (!ingreso.fecha || !ingreso.frecuencia) {
          datosActualizados = true
        }

        const { recurrenteMensual, ...ingresoActual } = ingreso
        return {
          ...ingresoActual,
          fecha: ingreso.fecha || hoy,
          frecuencia: ingreso.frecuencia ?? (
            recurrenteMensual ?? ingreso.concepto.toLowerCase().includes('sueldo')
              ? 'mensual'
              : 'unica'
          ),
        }
      })
      if (datosActualizados) {
        this.guardarDatos()
      }
    }

    if (ApplicationSettings.getString(this.SAMPLE_INITIALIZED_KEY) !== 'true') {
      if (this.ingresos.length === 0) {
        this.ingresos = [{
          id: Date.now(),
          concepto: 'Sueldo o salario',
          monto: 21000,
          fecha: hoy,
          frecuencia: 'mensual',
        }]
        this.guardarDatos()
      }
      ApplicationSettings.setString(this.SAMPLE_INITIALIZED_KEY, 'true')
    }
  }

  private guardarDatos(): void {
    ApplicationSettings.setString(this.STORAGE_KEY, JSON.stringify(this.ingresos))
  }

  getIngresos(): Ingreso[] {
    return this.ingresos
  }

  getIngresoPorId(id: number): Ingreso | undefined {
    return this.ingresos.find(ingreso => ingreso.id === id)
  }

  getTotalMensual(year = new Date().getFullYear(), month = new Date().getMonth() + 1): number {
    return this.ingresos
      .reduce((total, ingreso) => (
        total + ingreso.monto * monthlyOccurrences(ingreso.fecha, ingreso.frecuencia, year, month)
      ), 0)
  }

  getTotalDiario(date: Date): number {
    return this.ingresos
      .filter(ingreso => occursOnDate(ingreso.fecha, ingreso.frecuencia, date))
      .reduce((total, ingreso) => total + Number(ingreso.monto), 0)
  }

  agregarIngreso(nuevo: Omit<Ingreso, 'id'>): void {
    this.ingresos.push({ id: Date.now(), ...nuevo })
    this.guardarDatos()
  }

  actualizarIngreso(id: number, cambios: Omit<Ingreso, 'id'>): void {
    const index = this.ingresos.findIndex(ingreso => ingreso.id === id)
    if (index === -1) {
      throw new Error(`No se encontró el ingreso con id ${id}`)
    }

    this.ingresos[index] = { id, ...cambios }
    this.guardarDatos()
  }

  eliminarIngreso(id: number): void {
    this.ingresos = this.ingresos.filter(ingreso => ingreso.id !== id)
    this.guardarDatos()
  }
}
