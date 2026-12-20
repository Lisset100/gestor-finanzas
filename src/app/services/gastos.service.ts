import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import { DatabaseService } from './database.service'
import {
  FrecuenciaMovimiento,
  monthlyOccurrences,
  occursOnDate,
  toLocalDateString,
} from './finance-date'
import { CATEGORIAS_GASTO } from './gastos-categorias'

export interface Gasto {
  id: number
  nombre: string
  monto: number
  diaPago: number
  categoria: string
  fecha: string
  frecuencia: FrecuenciaMovimiento
}

interface GastoRow {
  id: number
  nombre: string
  monto: number
  dia_pago: number
  categoria: string
  fecha: string
  frecuencia: FrecuenciaMovimiento
}

interface GastoGuardado extends Omit<Gasto, 'fecha' | 'frecuencia'> {
  fecha?: string
  frecuencia?: FrecuenciaMovimiento
  recurrenteMensual?: boolean
}

@Injectable({
  providedIn: 'root',
})
export class GastosService {
  private readonly STORAGE_KEY = 'mis_gastos_v1'
  private readonly CUSTOM_CATEGORIES_KEY = 'categorias_custom_v1'
  private readonly MIGRADO_KEY = 'gastos_migrados_sqlite_v1'

  private gastos: Gasto[] = []
  private categoriasPersonalizadas: string[] = []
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

    const filas = await this.db.select<GastoRow>('SELECT * FROM gastos ORDER BY id ASC')

    if (filas.length > 0) {
      this.gastos = filas.map(fila => ({
        id: Number(fila.id),
        nombre: fila.nombre,
        monto: Number(fila.monto),
        diaPago: Number(fila.dia_pago),
        categoria: fila.categoria,
        fecha: fila.fecha,
        frecuencia: fila.frecuencia,
      }))
    } else if (!ApplicationSettings.getBoolean(this.MIGRADO_KEY, false)) {
      await this.migrarDesdeApplicationSettings()
    }

    this.sincronizarCategoriasPersonalizadas()
  }

  private async migrarDesdeApplicationSettings(): Promise<void> {
    const guardados = ApplicationSettings.getString(this.STORAGE_KEY)
    const hoy = toLocalDateString(new Date())

    if (guardados) {
      const gastosGuardados = JSON.parse(guardados) as GastoGuardado[]
      this.gastos = gastosGuardados.map(gasto => {
        const { recurrenteMensual, ...gastoActual } = gasto
        return {
          ...gastoActual,
          fecha: gasto.fecha || hoy,
          frecuencia: gasto.frecuencia ?? (recurrenteMensual !== false ? 'mensual' : 'unica'),
        }
      })
    } else {
      this.gastos = [
        { id: 1, nombre: 'Renta', monto: 4500, diaPago: 1, categoria: 'Vivienda', fecha: hoy, frecuencia: 'mensual' },
        { id: 2, nombre: 'Internet / Teléfono', monto: 599, diaPago: 15, categoria: 'Internet y telefonía', fecha: hoy, frecuencia: 'mensual' },
        { id: 3, nombre: 'Despensa / Súper', monto: 1200, diaPago: 10, categoria: 'Alimentación', fecha: hoy, frecuencia: 'mensual' },
      ]
    }

    for (const gasto of this.gastos) {
      await this.db.execute(
        `INSERT OR REPLACE INTO gastos (id, nombre, monto, dia_pago, categoria, fecha, frecuencia)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          gasto.id,
          gasto.nombre,
          gasto.monto,
          gasto.diaPago,
          gasto.categoria,
          gasto.fecha,
          gasto.frecuencia,
        ],
      )
    }

    ApplicationSettings.setBoolean(this.MIGRADO_KEY, true)
  }

  private sincronizarCategoriasPersonalizadas(): void {
    const categoriasUsadas = new Set(
      this.gastos
        .map(gasto => gasto.categoria.trim())
        .filter(categoria => categoria && !CATEGORIAS_GASTO.includes(categoria)),
    )
    this.categoriasPersonalizadas = Array.from(categoriasUsadas)
    ApplicationSettings.setString(
      this.CUSTOM_CATEGORIES_KEY,
      JSON.stringify(this.categoriasPersonalizadas),
    )
  }

  getCategoriasPersonalizadas(): string[] {
    return [...this.categoriasPersonalizadas]
  }

  getGastos(): Gasto[] {
    return this.gastos
  }

  getGastoPorId(id: number): Gasto | undefined {
    return this.gastos.find(gasto => gasto.id === id)
  }

  getTotalMensual(year = new Date().getFullYear(), month = new Date().getMonth() + 1): number {
    return this.gastos.reduce((total, gasto) => (
      total + gasto.monto * monthlyOccurrences(gasto.fecha, gasto.frecuencia, year, month)
    ), 0)
  }

  getTotalDiario(date: Date): number {
    return this.gastos
      .filter(gasto => occursOnDate(gasto.fecha, gasto.frecuencia, date, gasto.diaPago))
      .reduce((total, gasto) => total + Number(gasto.monto), 0)
  }

  getTotalPorCategoriaMensual(
    categoria: string,
    year = new Date().getFullYear(),
    month = new Date().getMonth() + 1,
  ): number {
    return this.gastos
      .filter(gasto => gasto.categoria === categoria)
      .reduce((total, gasto) => (
        total + gasto.monto * monthlyOccurrences(gasto.fecha, gasto.frecuencia, year, month)
      ), 0)
  }

  agregarGasto(nuevo: Omit<Gasto, 'id'>): void {
    const gasto: Gasto = { id: Date.now(), ...nuevo }
    this.gastos.push(gasto)
    this.sincronizarCategoriasPersonalizadas()

    void this.db.execute(
      `INSERT INTO gastos (id, nombre, monto, dia_pago, categoria, fecha, frecuencia)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        gasto.id,
        gasto.nombre,
        gasto.monto,
        gasto.diaPago,
        gasto.categoria,
        gasto.fecha,
        gasto.frecuencia,
      ],
    )
  }

  actualizarGasto(id: number, cambios: Omit<Gasto, 'id'>): void {
    const index = this.gastos.findIndex(gasto => gasto.id === id)
    if (index === -1) {
      throw new Error(`No se encontró el gasto con id ${id}`)
    }

    const gastoActualizado: Gasto = { id, ...cambios }
    this.gastos[index] = gastoActualizado
    this.sincronizarCategoriasPersonalizadas()

    void this.db.execute(
      `UPDATE gastos
       SET nombre = ?, monto = ?, dia_pago = ?, categoria = ?, fecha = ?, frecuencia = ?
       WHERE id = ?`,
      [
        gastoActualizado.nombre,
        gastoActualizado.monto,
        gastoActualizado.diaPago,
        gastoActualizado.categoria,
        gastoActualizado.fecha,
        gastoActualizado.frecuencia,
        id,
      ],
    )
  }

  eliminarGasto(id: number): void {
    this.gastos = this.gastos.filter(gasto => gasto.id !== id)
    this.sincronizarCategoriasPersonalizadas()

    void this.db.execute('DELETE FROM gastos WHERE id = ?', [id])
  }
}