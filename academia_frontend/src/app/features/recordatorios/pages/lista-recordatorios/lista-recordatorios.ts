import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  RecordatoriosPago
} from '../../../../core/models/recordatorios-pago';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-lista-recordatorios',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './lista-recordatorios.html',
  styleUrl: './lista-recordatorios.css'
})
export class ListaRecordatorios {

  private readonly mensualidadService =
    inject(MensualidadService);


  recordatorios =
    signal<RecordatoriosPago | null>(null);

  cargando =
    signal(true);

  error =
    signal('');


  ngOnInit(): void {

    this.cargarRecordatorios();

  }


  cargarRecordatorios(): void {

    this.cargando.set(true);

    this.error.set('');


    this.mensualidadService
      .obtenerRecordatorios()
      .subscribe({

        next: (respuesta) => {

          this.recordatorios.set(
            respuesta
          );

          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar recordatorios:',
            error
          );

          this.error.set(
            'No se pudieron cargar los recordatorios.'
          );

          this.cargando.set(false);

        }

      });

  }

  diasAtraso(
    fechaVencimiento: string
  ): number {

    const datos =
      this.recordatorios();

    if (!datos) {
      return 0;
    }


    const hoy =
      this.convertirFecha(
        datos.fecha
      );

    const vencimiento =
      this.convertirFecha(
        fechaVencimiento
      );


    const diferencia =
      hoy.getTime() -
      vencimiento.getTime();


    return Math.max(
      0,
      Math.floor(
        diferencia /
        (1000 * 60 * 60 * 24)
      )
    );

  }


  diasRestantes(
    fechaVencimiento: string
  ): number {

    const datos =
      this.recordatorios();

    if (!datos) {
      return 0;
    }


    const hoy =
      this.convertirFecha(
        datos.fecha
      );

    const vencimiento =
      this.convertirFecha(
        fechaVencimiento
      );


    const diferencia =
      vencimiento.getTime() -
      hoy.getTime();


    return Math.max(
      0,
      Math.floor(
        diferencia /
        (1000 * 60 * 60 * 24)
      )
    );

  }


  private convertirFecha(
    fecha: string
  ): Date {

    const [
      anio,
      mes,
      dia
    ] =
      fecha
        .split('-')
        .map(Number);


    return new Date(
      anio,
      mes - 1,
      dia
    );

  }

}