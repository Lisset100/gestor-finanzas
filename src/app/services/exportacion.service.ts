import { Injectable } from '@angular/core'
import { Application, knownFolders, isAndroid, isIOS } from '@nativescript/core'
import { ActivosService } from './activos.service'
import { GastosService } from './gastos.service'
import { IngresosService } from './ingresos.service'
import { PresupuestosService } from './presupuestos.service'
import { toLocalDateString } from './finance-date'

@Injectable({
  providedIn: 'root',
})
export class ExportacionService {
  constructor(
    private gastosService: GastosService,
    private ingresosService: IngresosService,
    private activosService: ActivosService,
    private presupuestosService: PresupuestosService,
  ) {}

  async exportarCsv(): Promise<void> {
    const archivo = knownFolders.documents().getFile(
      `respaldo-financiero-${toLocalDateString(new Date())}.csv`,
    )
    await archivo.writeText(this.generarCsv(), 'utf8')
    this.compartirArchivo(archivo.path)
  }

  private generarCsv(): string {
    const filas: string[][] = [[
      'Tipo',
      'ID',
      'Descripción',
      'Categoría',
      'Monto',
      'Valor actual',
      'Frecuencia',
      'Fecha de inicio',
      'Día de pago',
    ]]

    for (const gasto of this.gastosService.getGastos()) {
      filas.push([
        'Gasto',
        String(gasto.id),
        gasto.nombre,
        gasto.categoria,
        String(gasto.monto),
        '',
        gasto.frecuencia,
        gasto.fecha,
        gasto.frecuencia === 'mensual' ? String(gasto.diaPago) : '',
      ])
    }

    for (const ingreso of this.ingresosService.getIngresos()) {
      filas.push([
        'Ingreso',
        String(ingreso.id),
        ingreso.concepto,
        '',
        String(ingreso.monto),
        '',
        ingreso.frecuencia,
        ingreso.fecha,
        '',
      ])
    }

    for (const activo of this.activosService.getActivos()) {
      filas.push([
        'Activo',
        String(activo.id),
        activo.nombre,
        activo.tipo,
        String(activo.montoInvertido),
        String(activo.valorActual),
        activo.frecuencia,
        activo.fechaDeposito,
        '',
      ])
    }

    for (const presupuesto of this.presupuestosService.getPresupuestos()) {
      filas.push([
        'Presupuesto',
        '',
        presupuesto.categoria,
        presupuesto.categoria,
        String(presupuesto.limiteMensual),
        '',
        'mensual',
        '',
        '',
      ])
    }

    return `\uFEFF${filas.map(fila => fila.map(valor => this.escaparCampoCsv(valor)).join(',')).join('\r\n')}`
  }

  private escaparCampoCsv(valor: string): string {
    return `"${valor.replace(/"/g, '""')}"`
  }

  private compartirArchivo(ruta: string): void {
    if (isAndroid) {
      const activity = Application.android.foregroundActivity
      if (!activity) {
        throw new Error('No hay una actividad de Android disponible para compartir el archivo.')
      }

      const uri = androidx.core.content.FileProvider.getUriForFile(
        activity,
        `${Application.android.packageName}.fileprovider`,
        new java.io.File(ruta),
      )
      const intent = new android.content.Intent(android.content.Intent.ACTION_SEND)
      intent.setType('text/csv')
      intent.putExtra(android.content.Intent.EXTRA_STREAM, uri)
      intent.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
      activity.startActivity(
        android.content.Intent.createChooser(intent, 'Compartir respaldo CSV'),
      )
      return
    }

    if (isIOS) {
      const controladorRaiz = UIApplication.sharedApplication.keyWindow?.rootViewController
      if (!controladorRaiz) {
        throw new Error('No hay una pantalla disponible para compartir el archivo.')
      }

      const controladorCompartir = UIActivityViewController.alloc()
        .initWithActivityItemsApplicationActivities(
          [NSURL.fileURLWithPath(ruta)],
          null,
        )
      const popover = controladorCompartir.popoverPresentationController
      if (popover) {
        popover.sourceView = controladorRaiz.view
        popover.sourceRect = CGRectMake(
          controladorRaiz.view.bounds.size.width / 2,
          controladorRaiz.view.bounds.size.height / 2,
          1,
          1,
        )
      }
      controladorRaiz.presentViewControllerAnimatedCompletion(
        controladorCompartir,
        true,
        null,
      )
      return
    }

    throw new Error('Compartir archivos no está disponible en esta plataforma.')
  }
}
