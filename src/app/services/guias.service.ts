import { Injectable } from '@angular/core';
import { ApplicationSettings, Http } from '@nativescript/core';

export interface GuiaFinanciera {
  id: number;
  titulo: string;
  categoria: string;
  resumen: string;
  tiempoLectura: string;
}

@Injectable({
  providedIn: 'root',
})
export class GuiasService {
  // URL de respaldo si todavía no la has guardado en Ajustes
  private readonly urlPorDefecto =
    'https://luxury-prewashed-lumpiness.ngrok-free.dev';

  private obtenerUrlBase(): string {
    const guardada = ApplicationSettings.getString('ngrokUrl', '').trim();
    const base = guardada || this.urlPorDefecto;
    return base.replace(/\/+$/, ''); // quita diagonales extra al final
  }

  async buscarGuias(termino: string = ''): Promise<GuiaFinanciera[]> {
    const base = this.obtenerUrlBase();
    const q = encodeURIComponent(termino.trim());
    const url = q ? `${base}/api/guias?q=${q}` : `${base}/api/guias`;

    console.log('[GUIAS] Pidiendo:', url);

    const respuesta = await Http.request({
      url,
      method: 'GET',
      timeout: 10000,
      headers: {
        // Evita que Ngrok devuelva su página HTML de aviso en lugar de JSON
        'ngrok-skip-browser-warning': 'true',
      },
    });

    console.log('[GUIAS] Status:', respuesta.statusCode);

    if (respuesta.statusCode < 200 || respuesta.statusCode >= 300) {
      throw new Error(`Error del servidor (${respuesta.statusCode})`);
    }

    if (!respuesta.content) {
      console.log('[GUIAS] Respuesta vacía');
      return [];
    }

    const datos = respuesta.content.toJSON() as GuiaFinanciera[];
    console.log('[GUIAS] Total recibidas:', datos.length);
    return datos;
  }
}