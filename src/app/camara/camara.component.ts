import { ChangeDetectorRef, Component, NgZone } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import * as camera from '@nativescript/camera';
import * as SocialShare from '@nativescript/social-share';
import { Dialogs, ImageSource } from '@nativescript/core';

@Component({
  selector: 'ns-camara',
  templateUrl: './camara.component.html',
  standalone: false,
})
export class CamaraComponent {
  imagenCapturada: ImageSource | null = null;
  textoCompartir = 'Estoy administrando mis suscripciones y finanzas con mi app de NativeScript.';

  constructor(
    private routerExtensions: RouterExtensions,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  // Punto 3: Compartir contenido de tipo texto
  compartirTexto(): void {
    SocialShare.shareText(this.textoCompartir, 'Compartir texto');
  }

  // Punto 5: Tomar fotografía con la cámara
  async tomarFoto(): Promise<void> {
    try {
      const disponible = camera.isAvailable();
      if (!disponible) {
        await Dialogs.alert({
          title: 'Cámara no disponible',
          message: 'Este dispositivo o emulador no tiene cámara disponible.',
          okButtonText: 'OK',
        });
        return;
      }

      await camera.requestPermissions();

      const asset = await camera.takePicture({
        width: 1024,
        height: 1024,
        keepAspectRatio: true,
        saveToGallery: false,
      });

      const source = await ImageSource.fromAsset(asset);

      this.ngZone.run(() => {
        this.imagenCapturada = source;
        this.cdr.detectChanges();
      });
    } catch (err) {
      console.error('[CAMARA] Error al tomar foto:', err);
    }
  }

  // Puntos 4 y 6: Compartir la imagen tomada por la cámara con social-share
  compartirImagen(): void {
    if (!this.imagenCapturada) {
      Dialogs.alert({
        title: 'Sin imagen',
        message: 'Primero toma una foto con la cámara.',
        okButtonText: 'Entendido',
      });
      return;
    }

    SocialShare.shareImage(this.imagenCapturada, 'Compartir foto');
  }

  regresar(): void {
    this.routerExtensions.back();
  }
}