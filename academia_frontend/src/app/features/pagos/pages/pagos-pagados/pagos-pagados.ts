import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  Mensualidad
} from '../../../../core/models/mensualidad';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-pagos-pagados',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './pagos-pagados.html',
  styleUrl: './pagos-pagados.css'
})
export class PagosPagados {

  private readonly mensualidadService =
    inject(MensualidadService);


  mensualidades =
    signal<Mensualidad[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  pagados = computed(() => {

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


  totalPagado = computed(() => {

    return this.pagados()
      .reduce(
        (total, mensualidad) =>
          total + Number(mensualidad.monto),
        0
      );

  });


  ngOnInit(): void {

    this.cargarMensualidades();

  }


  cargarMensualidades(): void {

    this.cargando.set(true);

    this.error.set('');


    this.mensualidadService
      .listar()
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