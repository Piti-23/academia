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
  selector: 'app-pagos-vencidos',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './pagos-vencidos.html',
  styleUrl: './pagos-vencidos.css'
})
export class PagosVencidos {

  private readonly mensualidadService =
    inject(MensualidadService);


  mensualidades =
    signal<Mensualidad[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  vencidos = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'VENCIDO'
      )
      .sort(
        (a, b) =>
          a.fechaVencimiento.localeCompare(
            b.fechaVencimiento
          )
      );

  });


  totalVencido = computed(() => {

    return this.vencidos()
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
            'Error al cargar mensualidades vencidas:',
            error
          );

          this.error.set(
            'No se pudieron cargar las mensualidades vencidas.'
          );

          this.cargando.set(false);

        }

      });

  }

}