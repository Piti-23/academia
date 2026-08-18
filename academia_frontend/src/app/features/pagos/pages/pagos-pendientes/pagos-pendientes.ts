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
  selector: 'app-pagos-pendientes',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './pagos-pendientes.html',
  styleUrl: './pagos-pendientes.css'
})
export class PagosPendientes {

  private readonly mensualidadService =
    inject(MensualidadService);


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
      )
      .sort(
        (a, b) =>
          a.fechaVencimiento.localeCompare(
            b.fechaVencimiento
          )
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