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
  Apoderado
} from '../../../../core/models/apoderado';

import {
  ApoderadoService
} from '../../../../core/services/apoderado.service';


@Component({
  selector: 'app-nuevo-apoderado',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './nuevo-apoderado.html',
  styleUrl: './nuevo-apoderado.css'
})
export class NuevoApoderado {

  private readonly fb =
    inject(FormBuilder);

  private readonly apoderadoService =
    inject(ApoderadoService);

  private readonly router =
    inject(Router);

  guardando =
    signal(false);

  error =
    signal('');


  formulario =
    this.fb.group({

      nombres: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      apellidos: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      dni: [''],

      telefono: [''],

      correo: [
        '',
        [
          Validators.email
        ]
      ]

    });


  guardar(): void {

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();

      return;
    }

    const datos =
      this.formulario.getRawValue();

    if (
      !datos.nombres ||
      !datos.apellidos
    ) {
      return;
    }

    const apoderado: Apoderado = {

      nombres:
        datos.nombres,

      apellidos:
        datos.apellidos,

      dni:
        datos.dni || null,

      telefono:
        datos.telefono || null,

      correo:
        datos.correo || null

    };


    this.guardando.set(true);

    this.error.set('');


    this.apoderadoService
      .crear(apoderado)
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/apoderados'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al crear apoderado:',
            error
          );

          this.error.set(
            'No se pudo registrar el apoderado.'
          );

          this.guardando.set(false);

        }

      });
  }
}