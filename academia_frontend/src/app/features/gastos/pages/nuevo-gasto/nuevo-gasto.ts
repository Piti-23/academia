import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  Gasto
} from '../../../../core/models/gasto';

import {
  GastoService
} from '../../../../core/services/gasto.service';


@Component({
  selector: 'app-nuevo-gasto',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './nuevo-gasto.html',
  styleUrl: './nuevo-gasto.css'
})
export class NuevoGasto {

  private readonly fb =
    inject(FormBuilder);

  private readonly gastoService =
    inject(GastoService);

  private readonly router =
    inject(Router);


  guardando =
    signal(false);

  error =
    signal('');


  hoy =
    (() => {

      const fecha =
        new Date();

      const anio =
        fecha.getFullYear();

      const mes =
        String(
          fecha.getMonth() + 1
        ).padStart(2, '0');

      const dia =
        String(
          fecha.getDate()
        ).padStart(2, '0');

      return `${anio}-${mes}-${dia}`;

    })();


  formulario =
    this.fb.group({

      fecha: [
        this.hoy,
        Validators.required
      ],

      concepto: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      categoria: [
        '',
        Validators.required
      ],

      monto: [
        null as number | null,
        [
          Validators.required,
          Validators.min(0.01)
        ]
      ],

      metodoPago: [''],

      observaciones: ['']

    });


  guardar(): void {

    if (this.formulario.invalid) {

      this.formulario
        .markAllAsTouched();

      return;
    }


    const datos =
      this.formulario.getRawValue();


    if (
      !datos.fecha ||
      !datos.concepto ||
      !datos.categoria ||
      datos.monto == null
    ) {

      return;
    }


    if (
      datos.fecha > this.hoy
    ) {

      this.error.set(
        'La fecha del gasto no puede ser futura.'
      );

      return;
    }


    const gasto: Gasto = {

      fecha:
        datos.fecha,

      concepto:
        datos.concepto.trim(),

      categoria:
        datos.categoria,

      monto:
        datos.monto,

      metodoPago:
        datos.metodoPago || null,

      observaciones:
        datos.observaciones || null

    };


    this.guardando.set(true);

    this.error.set('');


    this.gastoService
      .crear(gasto)
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/gastos'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al registrar gasto:',
            error
          );

          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo registrar el gasto.'
          );

          this.guardando.set(false);

        }

      });

  }

}