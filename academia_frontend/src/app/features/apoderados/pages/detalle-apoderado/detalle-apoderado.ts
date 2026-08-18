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
  Apoderado
} from '../../../../core/models/apoderado';

import {
  Estudiante
} from '../../../../core/models/estudiante';

import {
  ApoderadoService
} from '../../../../core/services/apoderado.service';

import {
  EstudianteService
} from '../../../../core/services/estudiante.service';


@Component({
  selector: 'app-detalle-apoderado',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './detalle-apoderado.html',
  styleUrl: './detalle-apoderado.css'
})
export class DetalleApoderado {

  private readonly route =
    inject(ActivatedRoute);

  private readonly apoderadoService =
    inject(ApoderadoService);

  private readonly estudianteService =
    inject(EstudianteService);


  apoderado =
    signal<Apoderado | null>(null);

  estudiantes =
    signal<Estudiante[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  alumnosACargo = computed(() => {

    const apoderadoActual =
      this.apoderado();

    if (!apoderadoActual?.id) {
      return [];
    }

    return this.estudiantes().filter(
      estudiante =>
        estudiante.apoderado?.id ===
        apoderadoActual.id
    );
  });


  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (!id || Number.isNaN(id)) {

      this.error.set(
        'El apoderado no es válido.'
      );

      this.cargando.set(false);

      return;
    }

    this.cargarApoderado(id);
  }


  cargarApoderado(id: number): void {

    this.apoderadoService
      .buscarPorId(id)
      .subscribe({

        next: (apoderado) => {

          this.apoderado.set(
            apoderado
          );

          this.cargarEstudiantes();
        },

        error: (error) => {

          console.error(
            'Error al cargar apoderado:',
            error
          );

          this.error.set(
            'No se pudo cargar el apoderado.'
          );

          this.cargando.set(false);
        }

      });
  }


  cargarEstudiantes(): void {

    this.estudianteService
      .listar()
      .subscribe({

        next: (estudiantes) => {

          this.estudiantes.set(
            estudiantes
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

    const mes =
      hoy.getMonth() -
      nacimiento.getMonth();

    if (
      mes < 0 ||
      (
        mes === 0 &&
        hoy.getDate() <
        nacimiento.getDate()
      )
    ) {
      edad--;
    }

    return edad;
  }

}