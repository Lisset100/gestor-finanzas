import { Directive } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Directive({
  standalone: false,
  selector: '[appMontoPositivo]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: ValidarMontoDirective,
      multi: true,
    },
  ],
})
export class ValidarMontoDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const valor = (control.value ?? '').toString().trim();

    if (valor === '') {
      return null;
    }

    const monto = Number(valor);
    if (!Number.isFinite(monto) || monto <= 0) {
      return {
        montoPositivo: {
          valorIngresado: valor,
        },
      };
    }

    return null;
  }
}