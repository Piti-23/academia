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
  Categoria
} from '../../../../core/models/categoria';

import {
  Estudiante
} from '../../../../core/models/estudiante';

import {
  CategoriaService
} from '../../../../core/services/categoria.service';

import {
  EstudianteService
} from '../../../../core/services/estudiante.service';

@Component({
  selector: 'app-detalle-categoria',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './detalle-categoria.html',
  styleUrl: './detalle-categoria.css'
})
export class DetalleCategoria {

  private readonly route =
    inject(ActivatedRoute);

  private readonly categoriaService =
    inject(CategoriaService);

  private readonly estudianteService =
    inject(EstudianteService);

  categoria =
    signal<Categoria | null>(null);

  estudiantes =
    signal<Estudiante[]>([]);

  cargando =
    signal(true);

  error =
    signal('');

  alumnosCategoria = computed(() => {

    const categoriaActual =
      this.categoria();

    if (!categoriaActual?.id) {
      return [];
    }

    return this.estudiantes().filter(
      estudiante =>
        estudiante.categoria?.id ===
        categoriaActual.id
    );
  });


  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (!id || Number.isNaN(id)) {

      this.error.set(
        'La categoría no es válida.'
      );

      this.cargando.set(false);

      return;
    }

    this.cargarCategoria(id);
  }


  cargarCategoria(id: number): void {

    this.categoriaService
      .buscarPorId(id)
      .subscribe({

        next: (categoria) => {

          this.categoria.set(
            categoria
          );

          this.cargarEstudiantes();
        },

        error: (error) => {

          console.error(error);

          this.error.set(
            'No se pudo cargar la categoría.'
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

          console.error(error);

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
        fechaNacimiento +
        'T00:00:00'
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