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
  selector: 'app-mensualidades-pagadas',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './mensualidades-pagadas.html',
  styleUrl: './mensualidades-pagadas.css'
})
export class MensualidadesPagadas {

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


  pagadas = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'PAGADO'
      )
      .sort(
        (a, b) =>
          (b.fechaPago ?? '')
            .localeCompare(
              a.fechaPago ?? ''
            )
      );

  });


  totalCobrado = computed(() => {

    return this.pagadas()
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
            'Error al cargar mensualidades pagadas:',
            error
          );

          this.error.set(
            'No se pudieron cargar las mensualidades pagadas.'
          );

          this.cargando.set(false);

        }

      });

  }

}