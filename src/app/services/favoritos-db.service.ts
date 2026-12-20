import { Injectable } from '@angular/core';
import { openOrCreate, SQLiteDatabase } from '@nativescript-community/sqlite';
import { GuiaFinanciera } from './guias.service';

@Injectable({
  providedIn: 'root',
})
export class FavoritosDbService {
  private db: SQLiteDatabase | null = null;

  private async obtenerDb(): Promise<SQLiteDatabase> {
    if (this.db) {
      return this.db;
    }

    this.db = openOrCreate('finanzas.db');
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS guias_favoritas (
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL,
        resumen TEXT NOT NULL,
        tiempoLectura TEXT NOT NULL
      )
    `);

    return this.db;
  }

  async obtenerFavoritas(): Promise<GuiaFinanciera[]> {
    const db = await this.obtenerDb();
    const filas = await db.select(
      'SELECT id, titulo, categoria, resumen, tiempoLectura FROM guias_favoritas ORDER BY id DESC'
    );
    return (filas || []) as unknown as GuiaFinanciera[];
  }

  async guardarFavorita(guia: GuiaFinanciera): Promise<void> {
    const db = await this.obtenerDb();
    await db.execute(
      `INSERT OR REPLACE INTO guias_favoritas (id, titulo, categoria, resumen, tiempoLectura)
       VALUES (?, ?, ?, ?, ?)`,
      [guia.id, guia.titulo, guia.categoria, guia.resumen, guia.tiempoLectura]
    );
  }

  async eliminarFavorita(id: number): Promise<void> {
    const db = await this.obtenerDb();
    await db.execute('DELETE FROM guias_favoritas WHERE id = ?', [id]);
  }
}