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
  Pago
} from '../../../../core/models/pago';

import {
  Estudiante
} from '../../../../core/models/estudiante';

import {
  PagoService
} from '../../../../core/services/pago.service';

import {
  EstudianteService
} from '../../../../core/services/estudiante.service';


@Component({
  selector: 'app-nuevo-pago',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './nuevo-pago.html',
  styleUrl: './nuevo-pago.css'
})
export class NuevoPago {

  private readonly fb =
    inject(FormBuilder);

  private readonly pagoService =
    inject(PagoService);

  private readonly estudianteService =
    inject(EstudianteService);

  private readonly router =
    inject(Router);


  estudiantes =
    signal<Estudiante[]>([]);

  guardando =
    signal(false);

  cargandoEstudiantes =
    signal(true);

  error =
    signal('');


  formulario =
    this.fb.group({

      estudianteId: [
        null as number | null,
        Validators.required
      ],

      monto: [
        null as number | null,
        [
          Validators.required,
          Validators.min(0.01)
        ]
      ],

      periodo: [
        '',
        Validators.required
      ],

      fechaVencimiento: [
        '',
        Validators.required
      ],

      fechaPago: [''],

      metodoPago: [''],

      observaciones: ['']

    });


  ngOnInit(): void {

    this.cargarEstudiantes();

  }


  cargarEstudiantes(): void {

    this.cargandoEstudiantes.set(true);

    this.estudianteService
      .listar()
      .subscribe({

        next: (respuesta) => {

          this.estudiantes.set(
            respuesta
          );

          this.cargandoEstudiantes.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar estudiantes:',
            error
          );

          this.error.set(
            'No se pudieron cargar los estudiantes.'
          );

          this.cargandoEstudiantes.set(false);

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
      datos.estudianteId === null ||
      datos.monto === null ||
      !datos.periodo ||
      !datos.fechaVencimiento
    ) {

      return;

    }


    const estudianteSeleccionado =
      this.estudiantes().find(
        estudiante =>
          estudiante.id === datos.estudianteId
      );


    if (!estudianteSeleccionado) {

      this.error.set(
        'El estudiante seleccionado no es válido.'
      );

      return;

    }


    const pago: Pago = {

      estudiante:
        estudianteSeleccionado,

      monto:
        datos.monto,

      periodo:
        datos.periodo,

      fechaVencimiento:
        datos.fechaVencimiento,

      fechaPago:
        datos.fechaPago || null,

      metodoPago:
        datos.metodoPago || null,

      estado:
        'PENDIENTE',

      observaciones:
        datos.observaciones || null

    };


    this.guardando.set(true);

    this.error.set('');


    this.pagoService
      .crear(pago)
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/pagos'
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