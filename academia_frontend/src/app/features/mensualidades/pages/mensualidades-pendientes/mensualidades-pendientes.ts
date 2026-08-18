import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  Mensualidad
} from '../../../../core/models/mensualidad';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-mensualidades-pendientes',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './mensualidades-pendientes.html',
  styleUrl: './mensualidades-pendientes.css'
})
export class MensualidadesPendientes {

  private readonly route =
    inject(ActivatedRoute);

  private readonly mensualidadService =
    inject(MensualidadService);


  periodo =
    signal('');

  mensualidades =
    signal<Mensualidad[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  pendientes = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'PENDIENTE'
      );

  });


  totalPendiente = computed(() => {

    return this.pendientes()
      .reduce(
        (total, mensualidad) =>
          total + Number(mensualidad.monto),
        0
      );

  });


  ngOnInit(): void {

    const periodo =
      this.route.snapshot.paramMap.get(
        'periodo'
      );


    if (!periodo) {

      this.error.set(
        'El período no es válido.'
      );

      this.cargando.set(false);

      return;
    }


    this.periodo.set(
      periodo
    );


    this.cargarMensualidades();

  }


  cargarMensualidades(): void {

    this.cargando.set(true);

    this.error.set('');


    this.mensualidadService
      .listarPorPeriodo(
        this.periodo()
      )
      .subscribe({

        next: (respuesta) => {

          this.mensualidades.set(
            respuesta
          );

          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar mensualidades pendientes:',
            error
          );


          this.error.set(
            'No se pudieron cargar las mensualidades pendientes.'
          );


          this.cargando.set(false);

        }

      });

  }

}