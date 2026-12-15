import { Injectable } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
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
  private gastos: Gasto[] = []
  private categoriasPersonalizadas: string[] = []

  constructor() {
    this.cargarDatos()
    this.cargarCategoriasPersonalizadas()
  }

  private cargarDatos(): void {
    const guardados = ApplicationSettings.getString(this.STORAGE_KEY)
    if (guardados) {
      const gastosGuardados = JSON.parse(guardados) as GastoGuardado[]
      let datosActualizados = false
      const hoy = toLocalDateString(new Date())
      this.gastos = gastosGuardados.map(gasto => {
        if (!gasto.fecha || !gasto.frecuencia) {
          datosActualizados = true
        }

        const { recurrenteMensual, ...gastoActual } = gasto
        return {
          ...gastoActual,
          fecha: gasto.fecha || hoy,
          frecuencia: gasto.frecuencia ?? (recurrenteMensual !== false ? 'mensual' : 'unica'),
        }
      })
      if (datosActualizados) {
        this.guardarDatos()
      }
    } else {
      const hoy = toLocalDateString(new Date())
      this.gastos = [
        { id: 1, nombre: 'Renta', monto: 4500, diaPago: 1, categoria: 'Vivienda', fecha: hoy, frecuencia: 'mensual' },
        { id: 2, nombre: 'Internet / Teléfono', monto: 599, diaPago: 15, categoria: 'Internet y telefonía', fecha: hoy, frecuencia: 'mensual' },
        { id: 3, nombre: 'Despensa / Súper', monto: 1200, diaPago: 10, categoria: 'Alimentación', fecha: hoy, frecuencia: 'mensual' },
      ]
      this.guardarDatos()
    }
  }

  private guardarDatos(): void {
    ApplicationSettings.setString(this.STORAGE_KEY, JSON.stringify(this.gastos))
  }

  private cargarCategoriasPersonalizadas(): void {
    const guardadas = ApplicationSettings.getString(this.CUSTOM_CATEGORIES_KEY)
    const categoriasGuardadas = guardadas
      ? JSON.parse(guardadas) as string[]
      : []
    const categoriasUsadas = [
      ...categoriasGuardadas,
      ...this.gastos.map(gasto => gasto.categoria),
    ]
      .map(categoria => categoria.trim())
      .filter(Boolean)
    const usadas = new Set(
      this.gastos
        .map(gasto => gasto.categoria.trim())
        .filter(categoria => !CATEGORIAS_GASTO.includes(categoria)),
    )
    this.categoriasPersonalizadas = categoriasUsadas
      .filter(categoria => usadas.has(categoria))
      .filter((categoria, index, lista) =>
        lista.findIndex(otra =>
          otra.toLocaleLowerCase() === categoria.toLocaleLowerCase(),
        ) === index,
      )

    ApplicationSettings.setString(
      this.CUSTOM_CATEGORIES_KEY,
      JSON.stringify(this.categoriasPersonalizadas),
    )
  }

  private sincronizarCategoriasPersonalizadas(): void {
    const categoriasUsadas = new Set(
      this.gastos
        .map(gasto => gasto.categoria.trim())
        .filter(categoria =>
          categoria && !CATEGORIAS_GASTO.includes(categoria),
        ),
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
    const id = Date.now()
    this.gastos.push({ id, ...nuevo })
    this.sincronizarCategoriasPersonalizadas()
    this.guardarDatos()
  }

  actualizarGasto(id: number, cambios: Omit<Gasto, 'id'>): void {
    const index = this.gastos.findIndex(gasto => gasto.id === id)
    if (index === -1) {
      throw new Error(`No se encontró el gasto con id ${id}`)
    }

    this.gastos[index] = { id, ...cambios }
    this.sincronizarCategoriasPersonalizadas()
    this.guardarDatos()
  }

  eliminarGasto(id: number): void {
    this.gastos = this.gastos.filter(gasto => gasto.id !== id)
    this.sincronizarCategoriasPersonalizadas()
    this.guardarDatos()
  }
}