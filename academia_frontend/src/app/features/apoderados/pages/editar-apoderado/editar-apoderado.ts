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
  ActivatedRoute,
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
  selector: 'app-editar-apoderado',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './editar-apoderado.html',
  styleUrl: './editar-apoderado.css'
})
export class EditarApoderado {

  private readonly fb =
    inject(FormBuilder);

  private readonly apoderadoService =
    inject(ApoderadoService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private idApoderado = 0;

  cargando =
    signal(true);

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


  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (
      !id ||
      Number.isNaN(id)
    ) {

      this.error.set(
        'El identificador del apoderado no es válido.'
      );

      this.cargando.set(false);

      return;
    }

    this.idApoderado = id;

    this.cargarApoderado();
  }


  cargarApoderado(): void {

    this.cargando.set(true);

    this.error.set('');

    this.apoderadoService
      .buscarPorId(this.idApoderado)
      .subscribe({

        next: (apoderado) => {

          this.formulario.patchValue({

            nombres:
              apoderado.nombres,

            apellidos:
              apoderado.apellidos,

            dni:
              apoderado.dni ?? '',

            telefono:
              apoderado.telefono ?? '',

            correo:
              apoderado.correo ?? ''

          });

          this.cargando.set(false);
        },

        error: (error) => {

          console.error(
            'Error al cargar apoderado:',
            error
          );

          this.error.set(
            'No se pudo cargar el apoderado.'
          );

          this.cargando.set(false);
        }

      });
  }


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

      id:
        this.idApoderado,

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
      .actualizar(
        this.idApoderado,
        apoderado
      )
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/apoderados'
          ]);
        },

        error: (error) => {

          console.error(
            'Error al actualizar apoderado:',
            error
          );

          this.error.set(
            'No se pudo actualizar el apoderado.'
          );

          this.guardando.set(false);
        }

      });
  }

}