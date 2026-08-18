import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import {
  CategoriaService
} from '../../../../core/services/categoria.service';

import {
  Categoria
} from '../../../../core/models/categoria';


@Component({
  selector: 'app-editar-categoria',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './editar-categoria.html',
  styleUrl: './editar-categoria.css'
})
export class EditarCategoria {

  private readonly fb =
    inject(FormBuilder);

  private readonly categoriaService =
    inject(CategoriaService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  private idCategoria = 0;

  cargando =
    signal(true);

  guardando =
    signal(false);

  error =
    signal('');


  formulario =
    this.fb.group({

      nombre: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      edadMinima: [
        null as number | null,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      edadMaxima: [
        null as number | null,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      estado: [true]

    });


  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (
      !id ||
      Number.isNaN(id)
    ) {

      this.error.set(
        'El identificador de la categoría no es válido.'
      );

      this.cargando.set(false);

      return;
    }

    this.idCategoria = id;

    this.cargarCategoria();
  }


  cargarCategoria(): void {

    this.cargando.set(true);

    this.error.set('');

    this.categoriaService
      .buscarPorId(this.idCategoria)
      .subscribe({

        next: (categoria) => {

          this.formulario.patchValue({

            nombre:
              categoria.nombre,

            edadMinima:
              categoria.edadMinima,

            edadMaxima:
              categoria.edadMaxima,

            estado:
              categoria.estado

          });

          this.cargando.set(false);
        },

        error: (error) => {

          console.error(
            'Error al cargar categoría:',
            error
          );

          this.error.set(
            'No se pudo cargar la categoría.'
          );

          this.cargando.set(false);
        }

      });
  }


  guardar(): void {

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();

      return;
    }


    const datos =
      this.formulario.getRawValue();


    if (
      !datos.nombre ||
      datos.edadMinima === null ||
      datos.edadMaxima === null
    ) {

      this.error.set(
        'Completa todos los campos obligatorios.'
      );

      return;
    }


    if (
      datos.edadMinima >
      datos.edadMaxima
    ) {

      this.error.set(
        'La edad mínima no puede ser mayor que la edad máxima.'
      );

      return;
    }


    const categoria: Categoria = {

      id:
        this.idCategoria,

      nombre:
        datos.nombre,

      edadMinima:
        datos.edadMinima,

      edadMaxima:
        datos.edadMaxima,

      estado:
        datos.estado ?? true

    };


    this.guardando.set(true);

    this.error.set('');


    this.categoriaService
      .actualizar(
        this.idCategoria,
        categoria
      )
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/categorias'
          ]);
        },

        error: (error) => {

          console.error(
            'Error al actualizar categoría:',
            error
          );

          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo actualizar la categoría.'
          );

          this.guardando.set(false);
        }

      });
  }

}