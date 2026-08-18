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
  Mensualidad
} from '../../../../core/models/mensualidad';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-registrar-pago',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './registrar-pago.html',
  styleUrl: './registrar-pago.css'
})
export class RegistrarPago {

  private readonly fb =
    inject(FormBuilder);

  private readonly mensualidadService =
    inject(MensualidadService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  mensualidad =
    signal<Mensualidad | null>(null);

  cargando =
    signal(true);

  guardando =
    signal(false);

  error =
    signal('');

  hoy =
    (() => {

      const fecha = new Date();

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

  private idMensualidad = 0;


  formulario =
    this.fb.group({

      fechaPago: [
        '',
        Validators.required
      ],

      metodoPago: [
        '',
        Validators.required
      ],

      observaciones: ['']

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
        'La mensualidad seleccionada no es válida.'
      );

      this.cargando.set(false);

      return;
    }


    this.idMensualidad = id;

    this.cargarMensualidad();
  }


  cargarMensualidad(): void {

    this.cargando.set(true);

    this.error.set('');


    this.mensualidadService
      .buscarPorId(
        this.idMensualidad
      )
      .subscribe({

        next: (respuesta) => {

          this.mensualidad.set(
            respuesta
          );


          /*
           * Si ya estaba pagada,
           * cargamos los datos existentes.
           */
          this.formulario.patchValue({

            fechaPago:
              respuesta.fechaPago ?? '',

            metodoPago:
              respuesta.metodoPago ?? '',

            observaciones:
              respuesta.observaciones ?? ''

          });


          this.cargando.set(false);

        },


        error: (error) => {

          console.error(
            'Error al cargar mensualidad:',
            error
          );


          this.error.set(
            'No se pudo cargar la mensualidad.'
          );


          this.cargando.set(false);

        }

      });
  }


  guardar(): void {

    if (
      this.formulario.invalid
    ) {

      this.formulario
        .markAllAsTouched();

      return;
    }


    const mensualidadActual =
      this.mensualidad();


    if (!mensualidadActual) {

      this.error.set(
        'No se encontró la mensualidad.'
      );

      return;
    }


    const datos =
      this.formulario.getRawValue();


    if (
      !datos.fechaPago ||
      !datos.metodoPago
    ) {

      this.error.set(
        'Completa la fecha y el método de pago.'
      );

      return;
    }


    const hoy =
      new Date()
        .toISOString()
        .split('T')[0];


    if (
      datos.fechaPago > hoy
    ) {

      this.error.set(
        'La fecha de pago no puede ser futura.'
      );

      return;
    }


    const mensualidadActualizada: Mensualidad = {

      ...mensualidadActual,

      fechaPago:
        datos.fechaPago,

      metodoPago:
        datos.metodoPago,

      observaciones:
        datos.observaciones || null

    };


    this.guardando.set(true);

    this.error.set('');


    this.mensualidadService
      .actualizar(
        this.idMensualidad,
        mensualidadActualizada
      )
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/mensualidades'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al registrar pago:',
            error
          );

          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo registrar el pago.'
          );

          this.guardando.set(false);

        }

      });

  }

}