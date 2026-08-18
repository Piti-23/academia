import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  RouterLink
} from '@angular/router';

import {
  BalanceMensual
} from '../../../../core/models/balance-mensual';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-lista-mensualidades',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './lista-mensualidades.html',
  styleUrl: './lista-mensualidades.css'
})
export class ListaMensualidades {

  private readonly mensualidadService =
    inject(MensualidadService);


  periodoSeleccionado =
    signal('SEPTIEMBRE-2026');

  balance =
    signal<BalanceMensual | null>(null);

  cargando =
    signal(false);

  generando =
    signal(false);

  error =
    signal('');

  mensaje =
    signal('');


  ngOnInit(): void {

    this.cargarBalance();

  }


  cambiarPeriodo(
    periodo: string
  ): void {

    this.periodoSeleccionado.set(
      periodo
    );

    this.cargarBalance();

  }


  cargarBalance(): void {

    const periodo =
      this.periodoSeleccionado();

    if (!periodo) {
      return;
    }


    this.cargando.set(true);

    this.error.set('');

    this.mensaje.set('');


    this.mensualidadService
      .obtenerBalance(
        periodo
      )
      .subscribe({

        next: (respuesta) => {

          this.balance.set(
            respuesta
          );

          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar balance:',
            error
          );

          this.error.set(
            'No se pudo cargar el balance mensual.'
          );

          this.cargando.set(false);

        }

      });

  }


  generarMensualidades(): void {

    const periodo =
      this.periodoSeleccionado();

    if (!periodo) {
      return;
    }


    const confirmado =
      window.confirm(
        `¿Deseas generar las mensualidades de ${periodo}?`
      );


    if (!confirmado) {
      return;
    }


    this.generando.set(true);

    this.error.set('');

    this.mensaje.set('');


    this.mensualidadService
      .generar(
        periodo
      )
      .subscribe({

        next: (respuesta) => {

          this.generando.set(false);


          this.mensaje.set(
            `Generadas: ${respuesta.generadas}. ` +
            `Ya existentes: ${respuesta.yaExistentes}. ` +
            `Sin monto: ${respuesta.sinMonto}. ` +
            `Sin día de pago: ${respuesta.sinDiaPago}.`
          );


          this.cargarBalance();

        },

        error: (error) => {

          console.error(
            'Error al generar mensualidades:',
            error
          );


          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudieron generar las mensualidades.'
          );


          this.generando.set(false);

        }

      });

  }

}