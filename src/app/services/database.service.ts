import { Injectable } from '@angular/core';
import { openOrCreate, SQLiteDatabase } from '@nativescript-community/sqlite';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private db: SQLiteDatabase | null = null;
  private inicializada: Promise<void> | null = null;

  init(): Promise<void> {
    if (!this.inicializada) {
      this.inicializada = this.crearTablas();
    }
    return this.inicializada;
  }

  private async crearTablas(): Promise<void> {
    this.db = openOrCreate('finanzas.db');

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS gastos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        monto REAL NOT NULL,
        dia_pago INTEGER NOT NULL,
        categoria TEXT NOT NULL,
        fecha TEXT NOT NULL,
        frecuencia TEXT NOT NULL
      )
    `);

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS ingresos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        concepto TEXT NOT NULL,
        monto REAL NOT NULL,
        fecha TEXT NOT NULL,
        frecuencia TEXT NOT NULL
      )
    `);

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS activos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        nombre TEXT NOT NULL,
        monto_invertido REAL NOT NULL,
        valor_actual REAL NOT NULL,
        fecha_actualizacion TEXT NOT NULL,
        fecha_deposito TEXT NOT NULL,
        frecuencia TEXT NOT NULL
      )
    `);

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS favoritos (
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL,
        resumen TEXT NOT NULL,
        tiempo_lectura TEXT NOT NULL
      )
    `);
  }

  async execute(sql: string, params: unknown[] = []): Promise<unknown> {
    await this.init();
    if (!this.db) {
      throw new Error('La base de datos SQLite no está inicializada.');
    }
    return this.db.execute(sql, params as never[]);
  }

  async select<T = Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    await this.init();
    if (!this.db) {
      return [];
    }
    return (await this.db.select(sql, params as never[])) as T[];
  }
}