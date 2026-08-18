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
  selector: 'app-lista-pagos',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './lista-pagos.html',
  styleUrl: './lista-pagos.css'
})
export class ListaPagos {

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
      );

  });


  vencidos = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'VENCIDO'
      );

  });


  pagados = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'PAGADO'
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


  totalVencido = computed(() => {

    return this.vencidos()
      .reduce(
        (total, mensualidad) =>
          total + Number(mensualidad.monto),
        0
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
            'Error al cargar mensualidades:',
            error
          );


          this.error.set(
            'No se pudo cargar el resumen general de pagos.'
          );


          this.cargando.set(false);

        }

      });

  }

}