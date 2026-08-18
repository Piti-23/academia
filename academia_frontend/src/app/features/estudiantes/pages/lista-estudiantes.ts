import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  EstudianteService
} from '../../../core/services/estudiante.service';

import {
  Estudiante
} from '../../../core/models/estudiante';

@Component({
  selector: 'app-lista-estudiantes',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './lista-estudiantes.html',
  styleUrl: './lista-estudiantes.css'
})
export class ListaEstudiantes {

  private readonly estudianteService =
    inject(EstudianteService);

  estudiantes =
    signal<Estudiante[]>([]);

  cargando =
    signal(false);

  error =
    signal('');

  procesandoId =
    signal<number | null>(null);


  ngOnInit(): void {

    this.cargarEstudiantes();

  }


  cargarEstudiantes(): void {

    this.cargando.set(true);

    this.error.set('');

    this.estudianteService
      .listar()
      .subscribe({

        next: (respuesta) => {

          console.log(
            'Estudiantes recibidos:',
            respuesta
          );

          this.estudiantes.set(
            respuesta
          );

          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar estudiantes:',
            error
          );

          this.error.set(
            'No se pudieron cargar los estudiantes.'
          );

          this.cargando.set(false);

        }

      });

  }


  calcularEdad(
    fechaNacimiento: string
  ): number {

    const nacimiento =
      new Date(
        fechaNacimiento + 'T00:00:00'
      );

    const hoy =
      new Date();

    let edad =
      hoy.getFullYear() -
      nacimiento.getFullYear();

    const diferenciaMes =
      hoy.getMonth() -
      nacimiento.getMonth();

    if (
      diferenciaMes < 0 ||
      (
        diferenciaMes === 0 &&
        hoy.getDate() <
        nacimiento.getDate()
      )
    ) {

      edad--;

    }

    return edad;

  }


  cambiarEstado(
    estudiante: Estudiante
  ): void {

    if (!estudiante.id) {
      return;
    }


    /*
    * Si el estudiante está inactivo y queremos activarlo,
    * primero validamos que tenga monto mensual y día de pago.
    */
    if (
      !estudiante.estado &&
      (
        estudiante.montoMensual == null ||
        estudiante.montoMensual <= 0 ||
        estudiante.diaPago == null ||
        estudiante.diaPago < 1 ||
        estudiante.diaPago > 31
      )
    ) {

      window.alert(
        'Antes de activar al estudiante debes configurar su monto mensual y su día de pago.'
      );

      return;
    }


    const nuevoEstado =
      !estudiante.estado;


    let mensaje = '';


    if (nuevoEstado) {

      mensaje =
        `¿Deseas activar a ${estudiante.nombres} ${estudiante.apellidos}?\n\n` +
        `Monto mensual: S/ ${estudiante.montoMensual}\n` +
        `Día de pago: ${estudiante.diaPago}\n\n` +
        `El estudiante será incluido en las próximas mensualidades.`;

    } else {

      mensaje =
        `¿Deseas desactivar a ${estudiante.nombres} ${estudiante.apellidos}?\n\n` +
        `El estudiante dejará de recibir nuevas mensualidades.\n` +
        `Su historial y sus deudas existentes se conservarán.`;

    }


    const confirmado =
      window.confirm(
        mensaje
      );


    if (!confirmado) {
      return;
    }


    this.procesandoId.set(
      estudiante.id
    );


    const estudianteActualizado: Estudiante = {

      ...estudiante,

      estado: nuevoEstado

    };


    this.estudianteService
      .actualizar(
        estudiante.id,
        estudianteActualizado
      )
      .subscribe({

        next: (respuesta) => {

          const listaActualizada =
            this.estudiantes().map(
              alumno => {

                if (
                  alumno.id ===
                  estudiante.id
                ) {

                  return {
                    ...alumno,
                    estado: respuesta.estado
                  };

                }

                return alumno;

              }
            );


          this.estudiantes.set(
            listaActualizada
          );


          this.procesandoId.set(
            null
          );

        },


        error: (error) => {

          console.error(
            'Error al cambiar estado:',
            error
          );


          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo cambiar el estado del estudiante.'
          );


          this.procesandoId.set(
            null
          );

        }

      });

  }

}