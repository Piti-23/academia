import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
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
  selector: 'app-lista-categorias',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './lista-categorias.html',
  styleUrl: './lista-categorias.css'
})
export class ListaCategorias {

  private readonly categoriaService =
    inject(CategoriaService);

  private readonly estudianteService =
    inject(EstudianteService);

  categorias =
    signal<Categoria[]>([]);

  estudiantes =
    signal<Estudiante[]>([]);

  cargando =
    signal(false);

  error =
    signal('');

  procesandoId =
    signal<number | null>(null);


  ngOnInit(): void {

    this.cargarDatos();

  }


  cargarDatos(): void {

    this.cargando.set(true);

    this.error.set('');


    this.categoriaService
      .listar()
      .subscribe({

        next: (categorias) => {

          this.categorias.set(
            categorias
          );

          this.cargarEstudiantes();

        },

        error: (error) => {

          console.error(
            'Error al cargar categorías:',
            error
          );

          this.error.set(
            'No se pudieron cargar las categorías.'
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


  alumnosDeCategoria(
    categoriaId: number | undefined
  ): Estudiante[] {

    if (!categoriaId) {
      return [];
    }

    return this.estudiantes().filter(
      estudiante =>
        estudiante.categoria?.id === categoriaId
    );

  }


  cantidadAlumnos(
    categoriaId: number | undefined
  ): number {

    return this.alumnosDeCategoria(
      categoriaId
    ).length;

  }


  cambiarEstado(
    categoria: Categoria
  ): void {

    if (!categoria.id) {
      return;
    }

    const nuevoEstado =
      !categoria.estado;

    const accion =
      nuevoEstado
        ? 'activar'
        : 'desactivar';

    const confirmado =
      window.confirm(
        `¿Seguro que deseas ${accion} la categoría ${categoria.nombre}?`
      );

    if (!confirmado) {
      return;
    }

    this.procesandoId.set(
      categoria.id
    );

    const categoriaActualizada: Categoria = {
      ...categoria,
      estado: nuevoEstado
    };

    this.categoriaService
      .actualizar(
        categoria.id,
        categoriaActualizada
      )
      .subscribe({

        next: (respuesta) => {

          const lista =
            this.categorias().map(
              item =>
                item.id === categoria.id
                  ? respuesta
                  : item
            );

          this.categorias.set(
            lista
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
            'No se pudo cambiar el estado de la categoría.'
          );

          this.procesandoId.set(
            null
          );

        }

      });

  }

}