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
  Gasto
} from '../../../../core/models/gasto';

import {
  GastoService
} from '../../../../core/services/gasto.service';


@Component({
  selector: 'app-editar-gasto',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './editar-gasto.html',
  styleUrl: './editar-gasto.css'
})
export class EditarGasto {

  private readonly fb =
    inject(FormBuilder);

  private readonly gastoService =
    inject(GastoService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  gastoId =
    signal<number | null>(null);

  cargando =
    signal(true);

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
        '',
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


  ngOnInit(): void {

    const idTexto =
      this.route.snapshot.paramMap.get(
        'id'
      );


    if (!idTexto) {

      this.error.set(
        'El gasto no es válido.'
      );

      this.cargando.set(false);

      return;
    }


    const id =
      Number(idTexto);


    if (
      Number.isNaN(id) ||
      id <= 0
    ) {

      this.error.set(
        'El identificador del gasto no es válido.'
      );

      this.cargando.set(false);

      return;
    }


    this.gastoId.set(
      id
    );


    this.cargarGasto();

  }


  cargarGasto(): void {

    const id =
      this.gastoId();


    if (id === null) {
      return;
    }


    this.cargando.set(true);

    this.error.set('');


    this.gastoService
      .buscarPorId(id)
      .subscribe({

        next: (gasto) => {

          this.formulario.patchValue({

            fecha:
              gasto.fecha,

            concepto:
              gasto.concepto,

            categoria:
              gasto.categoria,

            monto:
              gasto.monto,

            metodoPago:
              gasto.metodoPago ?? '',

            observaciones:
              gasto.observaciones ?? ''

          });


          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar gasto:',
            error
          );


          if (error.status === 404) {

            this.error.set(
              'El gasto no existe.'
            );

          } else {

            this.error.set(
              'No se pudo cargar el gasto.'
            );

          }


          this.cargando.set(false);

        }

      });

  }


  guardar(): void {

    if (this.formulario.invalid) {

      this.formulario
        .markAllAsTouched();

      return;
    }


    const id =
      this.gastoId();


    if (id === null) {

      this.error.set(
        'El gasto no es válido.'
      );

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

      id: id,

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
      .actualizar(
        id,
        gasto
      )
      .subscribe({

        next: () => {

          this.guardando.set(false);


          this.router.navigate([
            '/gastos'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al actualizar gasto:',
            error
          );


          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo actualizar el gasto.'
          );


          this.guardando.set(false);

        }

      });

  }

}