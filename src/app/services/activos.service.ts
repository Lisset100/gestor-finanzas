import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import { DatabaseService } from './database.service'
import {
  FrecuenciaMovimiento,
  fromLocalDateString,
  monthlyOccurrences,
  occursOnDate,
  toLocalDateString,
} from './finance-date'

export interface Activo {
  id: number
  tipo: string
  nombre: string
  montoInvertido: number
  valorActual: number
  fechaActualizacion: string
  fechaDeposito: string
  frecuencia: FrecuenciaMovimiento
}

interface ActivoRow {
  id: number
  tipo: string
  nombre: string
  monto_invertido: number
  valor_actual: number
  fecha_actualizacion: string
  fecha_deposito: string
  frecuencia: FrecuenciaMovimiento
}

type ActivoGuardado = Omit<Activo, 'fechaDeposito' | 'frecuencia'> & {
  fechaDeposito?: string
  frecuencia?: FrecuenciaMovimiento
}

@Injectable({
  providedIn: 'root',
})
export class ActivosService {
  private readonly STORAGE_KEY = 'mis_activos_v1'
  private readonly SAMPLE_INITIALIZED_KEY = 'mis_activos_ejemplo_inicializado_v1'
  private readonly SAMPLE_AMOUNT_MIGRATION_KEY = 'mis_activos_fondo_ahorro_500_v1'
  private readonly MIGRADO_KEY = 'activos_migrados_sqlite_v1'

  private activos: Activo[] = []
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

    const filas = await this.db.select<ActivoRow>('SELECT * FROM activos ORDER BY id ASC')

    if (filas.length > 0) {
      this.activos = filas.map(fila => ({
        id: Number(fila.id),
        tipo: fila.tipo,
        nombre: fila.nombre,
        montoInvertido: Number(fila.monto_invertido),
        valorActual: Number(fila.valor_actual),
        fechaActualizacion: fila.fecha_actualizacion,
        fechaDeposito: fila.fecha_deposito,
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
      const activosGuardados = JSON.parse(guardados) as ActivoGuardado[]
      this.activos = activosGuardados.map(activo => ({
        ...activo,
        fechaDeposito: activo.fechaDeposito || activo.fechaActualizacion || hoy,
        frecuencia: activo.frecuencia ?? 'unica',
      }))
    }

    if (ApplicationSettings.getString(this.SAMPLE_INITIALIZED_KEY) !== 'true') {
      if (this.activos.length === 0) {
        this.activos = [{
          id: Date.now(),
          tipo: 'Ahorro',
          nombre: 'Fondo de ahorro',
          montoInvertido: 500,
          valorActual: 500,
          fechaActualizacion: hoy,
          fechaDeposito: hoy,
          frecuencia: 'unica',
        }]
      }
      ApplicationSettings.setString(this.SAMPLE_INITIALIZED_KEY, 'true')
    }

    if (ApplicationSettings.getString(this.SAMPLE_AMOUNT_MIGRATION_KEY) !== 'true') {
      const fondoAhorro = this.activos.find(
        activo => activo.tipo === 'Ahorro' && activo.nombre === 'Fondo de ahorro',
      )
      if (fondoAhorro?.montoInvertido === 0 && fondoAhorro.valorActual === 0) {
        fondoAhorro.montoInvertido = 500
        fondoAhorro.valorActual = 500
      }
      ApplicationSettings.setString(this.SAMPLE_AMOUNT_MIGRATION_KEY, 'true')
    }

    for (const activo of this.activos) {
      await this.db.execute(
        `INSERT OR REPLACE INTO activos (
           id, tipo, nombre, monto_invertido, valor_actual,
           fecha_actualizacion, fecha_deposito, frecuencia
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          activo.id,
          activo.tipo,
          activo.nombre,
          activo.montoInvertido,
          activo.valorActual,
          activo.fechaActualizacion,
          activo.fechaDeposito,
          activo.frecuencia,
        ],
      )
    }

    ApplicationSettings.setBoolean(this.MIGRADO_KEY, true)
  }

  getActivos(): Activo[] {
    return this.activos
  }

  getActivoPorId(id: number): Activo | undefined {
    return this.activos.find(activo => activo.id === id)
  }

  getTotalActivos(): number {
    return this.activos.reduce((total, activo) => total + activo.valorActual, 0)
  }

  getTotalInvertido(): number {
    const hoy = new Date()
    return this.activos.reduce((total, activo) => (
      total + activo.montoInvertido * this.getOcurrenciasHastaHoy(activo, hoy)
    ), 0)
  }

  getTotalDepositosMensual(year: number, month: number): number {
    return this.activos.reduce((total, activo) => (
      total + activo.montoInvertido * monthlyOccurrences(
        activo.fechaDeposito,
        activo.frecuencia,
        year,
        month,
      )
    ), 0)
  }

  getTotalDepositosDiario(date: Date): number {
    return this.activos
      .filter(activo => occursOnDate(activo.fechaDeposito, activo.frecuencia, date))
      .reduce((total, activo) => total + activo.montoInvertido, 0)
  }

  private getOcurrenciasHastaHoy(activo: Activo, hoy: Date): number {
    const inicio = fromLocalDateString(activo.fechaDeposito)
    const fechaActual = toLocalDateString(hoy)
    if (fechaActual < activo.fechaDeposito) {
      return 0
    }

    if (activo.frecuencia === 'unica') {
      return 1
    }

    if (activo.frecuencia === 'mensual') {
      return (
        (hoy.getFullYear() - inicio.getFullYear()) * 12 +
        hoy.getMonth() - inicio.getMonth() + 1
      )
    }

    const inicioUtc = Date.UTC(inicio.getFullYear(), inicio.getMonth(), inicio.getDate())
    const hoyUtc = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
    if (activo.frecuencia === 'quincenal') {
      let total = 0
      let year = inicio.getFullYear()
      let month = inicio.getMonth()

      while (year < hoy.getFullYear() || (year === hoy.getFullYear() && month <= hoy.getMonth())) {
        const ultimoDiaDelMes = new Date(year, month + 1, 0).getDate()
        for (const day of [15, ultimoDiaDelMes]) {
          const depositoUtc = Date.UTC(year, month, day)
          if (depositoUtc >= inicioUtc && depositoUtc <= hoyUtc) {
            total += 1
          }
        }

        if (month === 11) {
          year += 1
          month = 0
        } else {
          month += 1
        }
      }

      return total
    }

    const daysSinceStart = Math.floor((hoyUtc - inicioUtc) / 86400000)
    return activo.frecuencia === 'semanal'
      ? Math.floor(daysSinceStart / 7) + 1
      : daysSinceStart + 1
  }

  agregarActivo(nuevo: Omit<Activo, 'id'>): void {
    const activo: Activo = { id: Date.now(), ...nuevo }
    this.activos.push(activo)

    void this.db.execute(
      `INSERT INTO activos (
         id, tipo, nombre, monto_invertido, valor_actual,
         fecha_actualizacion, fecha_deposito, frecuencia
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        activo.id,
        activo.tipo,
        activo.nombre,
        activo.montoInvertido,
        activo.valorActual,
        activo.fechaActualizacion,
        activo.fechaDeposito,
        activo.frecuencia,
      ],
    )
  }

  actualizarActivo(id: number, cambios: Omit<Activo, 'id'>): void {
    const index = this.activos.findIndex(activo => activo.id === id)
    if (index === -1) {
      throw new Error(`No se encontró el activo con id ${id}`)
    }

    const activoActualizado: Activo = { id, ...cambios }
    this.activos[index] = activoActualizado

    void this.db.execute(
      `UPDATE activos
       SET tipo = ?, nombre = ?, monto_invertido = ?, valor_actual = ?,
           fecha_actualizacion = ?, fecha_deposito = ?, frecuencia = ?
       WHERE id = ?`,
      [
        activoActualizado.tipo,
        activoActualizado.nombre,
        activoActualizado.montoInvertido,
        activoActualizado.valorActual,
        activoActualizado.fechaActualizacion,
        activoActualizado.fechaDeposito,
        activoActualizado.frecuencia,
        id,
      ],
    )
  }

  eliminarActivo(id: number): void {
    this.activos = this.activos.filter(activo => activo.id !== id)

    void this.db.execute('DELETE FROM activos WHERE id = ?', [id])
  }
}