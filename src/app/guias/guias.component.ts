import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';
import { GuiasService, GuiaFinanciera } from '../services/guias.service';
import { FavoritosDbService } from '../services/favoritos-db.service';

@Component({
  selector: 'ns-guias',
  templateUrl: './guias.component.html',
  standalone: false,
})
export class GuiasComponent implements OnInit {
  guias: GuiaFinanciera[] = [];
  favoritas: GuiaFinanciera[] = [];
  idsFavoritas = new Set<number>();

  terminoBusqueda = '';
  soloFavoritas = false;
  cargando = false;
  error = '';

  constructor(
    private guiasService: GuiasService,
    private favoritosDb: FavoritosDbService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    await this.cargarFavoritas();
    await this.cargarGuias();
  }

  get guiasVisibles(): GuiaFinanciera[] {
    if (!this.soloFavoritas) {
      return this.guias;
    }

    const q = this.terminoBusqueda.trim().toLowerCase();
    if (!q) {
      return this.favoritas;
    }

    return this.favoritas.filter(
      (g) =>
        g.titulo.toLowerCase().includes(q) ||
        g.categoria.toLowerCase().includes(q) ||
        g.resumen.toLowerCase().includes(q)
    );
  }

  async cargarFavoritas(): Promise<void> {
    try {
      const lista = await this.favoritosDb.obtenerFavoritas();
      this.ngZone.run(() => {
        this.favoritas = lista;
        this.idsFavoritas = new Set(lista.map((g) => g.id));
        this.cdr.detectChanges();
      });
    } catch (err) {
      console.error('[SQLITE] Error cargando favoritas:', err);
    }
  }

  async cargarGuias(termino: string = ''): Promise<void> {
    this.cargando = true;
    this.error = '';
    this.cdr.detectChanges();

    try {
      const resultado = await this.guiasService.buscarGuias(termino);
      this.ngZone.run(() => {
        this.guias = Array.isArray(resultado) ? resultado : [];
        this.cargando = false;
        this.cdr.detectChanges();
      });
    } catch (err: any) {
      console.error('[GUIAS] Error:', err);
      this.ngZone.run(() => {
        this.error = `Error al cargar: ${err?.message || 'sin respuesta de la API'}`;
        this.guias = [];
        this.cargando = false;
        this.cdr.detectChanges();
      });
    }
  }

  esFavorita(id: number): boolean {
    return this.idsFavoritas.has(id);
  }

  async alternarFavorita(guia: GuiaFinanciera): Promise<void> {
    try {
      if (this.esFavorita(guia.id)) {
        await this.favoritosDb.eliminarFavorita(guia.id);
      } else {
        await this.favoritosDb.guardarFavorita(guia);
      }
      await this.cargarFavoritas();
    } catch (err) {
      console.error('[SQLITE] Error actualizando favorita:', err);
    }
  }

  cambiarVista(soloFavoritas: boolean): void {
    this.soloFavoritas = soloFavoritas;
    this.error = '';
    this.cdr.detectChanges();
  }

  onBuscar(args: any): void {
    const searchBar = args.object;
    this.terminoBusqueda = searchBar.text || '';
    if (!this.soloFavoritas) {
      this.cargarGuias(this.terminoBusqueda);
    } else {
      this.cdr.detectChanges();
    }
  }

  onLimpiar(): void {
    this.terminoBusqueda = '';
    if (!this.soloFavoritas) {
      this.cargarGuias('');
    } else {
      this.cdr.detectChanges();
    }
  }
}