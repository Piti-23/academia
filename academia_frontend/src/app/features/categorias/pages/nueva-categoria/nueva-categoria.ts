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
  selector: 'app-nueva-categoria',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './nueva-categoria.html',
  styleUrl: './nueva-categoria.css'
})
export class NuevaCategoria {

  private readonly fb =
    inject(FormBuilder);

  private readonly categoriaService =
    inject(CategoriaService);

  private readonly router =
    inject(Router);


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
      .crear(categoria)
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/categorias'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al crear categoría:',
            error
          );

          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo crear la categoría.'
          );

          this.guardando.set(false);

        }

      });

  }

}