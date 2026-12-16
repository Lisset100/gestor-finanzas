import { Injectable } from '@angular/core';
import { Application, isAndroid, Utils } from '@nativescript/core';

declare const android: any;
declare const UIAlertController: any;
declare const UIAlertControllerStyle: any;

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  mostrar(mensaje: string): void {
    if (isAndroid) {
      const context = Utils.android.getApplicationContext();
      android.widget.Toast.makeText(
        context,
        mensaje,
        android.widget.Toast.LENGTH_SHORT
      ).show();
      return;
    }

    const rootView = Application.getRootView();
    const viewController = rootView?.viewController;
    if (viewController) {
      const alert = UIAlertController.alertControllerWithTitleMessagePreferredStyle(
        null,
        mensaje,
        UIAlertControllerStyle.Alert
      );
      viewController.presentViewControllerAnimatedCompletion(alert, true, null);
      setTimeout(() => {
        alert.dismissViewControllerAnimatedCompletion(true, null);
      }, 1500);
    }
  }
}