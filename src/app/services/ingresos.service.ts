import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import { DatabaseService } from './database.service'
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

interface IngresoRow {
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
  private readonly MIGRADO_KEY = 'ingresos_migrados_sqlite_v1'

  private ingresos: Ingreso[] = []
  private inicializado: Promise<void> | null = null

  constructor(private db: DatabaseService) {
    this.init()
  }

  init(): Promise<void> {
    if (!this.inicializado) {
      this.inicializado = this.cargarDesdeSQLite()
    }
    return this.inicializado
  }

  private async cargarDesdeSQLite(): Promise<void> {
    await this.db.init()

    const filas = await this.db.select<IngresoRow>('SELECT * FROM ingresos ORDER BY id ASC')

    if (filas.length > 0) {
      this.ingresos = filas.map(fila => ({
        id: Number(fila.id),
        concepto: fila.concepto,
        monto: Number(fila.monto),
        fecha: fila.fecha,
        frecuencia: fila.frecuencia,
      }))
    } else if (!ApplicationSettings.getBoolean(this.MIGRADO_KEY, false)) {
      await this.migrarDesdeApplicationSettings()
    }
  }

  private async migrarDesdeApplicationSettings(): Promise<void> {
    const guardados = ApplicationSettings.getString(this.STORAGE_KEY)
    const hoy = toLocalDateString(new Date())

    if (guardados) {
      const ingresosGuardados = JSON.parse(guardados) as IngresoGuardado[]
      this.ingresos = ingresosGuardados.map(ingreso => {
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
      }
      ApplicationSettings.setString(this.SAMPLE_INITIALIZED_KEY, 'true')
    }

    for (const ingreso of this.ingresos) {
      await this.db.execute(
        `INSERT OR REPLACE INTO ingresos (id, concepto, monto, fecha, frecuencia)
         VALUES (?, ?, ?, ?, ?)`,
        [
          ingreso.id,
          ingreso.concepto,
          ingreso.monto,
          ingreso.fecha,
          ingreso.frecuencia,
        ],
      )
    }

    ApplicationSettings.setBoolean(this.MIGRADO_KEY, true)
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
    const ingreso: Ingreso = { id: Date.now(), ...nuevo }
    this.ingresos.push(ingreso)

    void this.db.execute(
      `INSERT INTO ingresos (id, concepto, monto, fecha, frecuencia)
       VALUES (?, ?, ?, ?, ?)`,
      [
        ingreso.id,
        ingreso.concepto,
        ingreso.monto,
        ingreso.fecha,
        ingreso.frecuencia,
      ],
    )
  }

  actualizarIngreso(id: number, cambios: Omit<Ingreso, 'id'>): void {
    const index = this.ingresos.findIndex(ingreso => ingreso.id === id)
    if (index === -1) {
      throw new Error(`No se encontró el ingreso con id ${id}`)
    }

    const ingresoActualizado: Ingreso = { id, ...cambios }
    this.ingresos[index] = ingresoActualizado

    void this.db.execute(
      `UPDATE ingresos
       SET concepto = ?, monto = ?, fecha = ?, frecuencia = ?
       WHERE id = ?`,
      [
        ingresoActualizado.concepto,
        ingresoActualizado.monto,
        ingresoActualizado.fecha,
        ingresoActualizado.frecuencia,
        id,
      ],
    )
  }

  eliminarIngreso(id: number): void {
    this.ingresos = this.ingresos.filter(ingreso => ingreso.id !== id)

    void this.db.execute('DELETE FROM ingresos WHERE id = ?', [id])
  }
}