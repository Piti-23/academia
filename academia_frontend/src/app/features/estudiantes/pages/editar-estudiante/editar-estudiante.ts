import {
  Component,
  computed,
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
  EstudianteService
} from '../../../../core/services/estudiante.service';

import {
  CategoriaService
} from '../../../../core/services/categoria.service';

import {
  ApoderadoService
} from '../../../../core/services/apoderado.service';

import {
  Estudiante
} from '../../../../core/models/estudiante';

import {
  Categoria
} from '../../../../core/models/categoria';

import {
  Apoderado
} from '../../../../core/models/apoderado';


@Component({
  selector: 'app-editar-estudiante',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './editar-estudiante.html',
  styleUrl: './editar-estudiante.css'
})
export class EditarEstudiante {

  private readonly fb =
    inject(FormBuilder);

  private readonly estudianteService =
    inject(EstudianteService);

  private readonly categoriaService =
    inject(CategoriaService);

  private readonly apoderadoService =
    inject(ApoderadoService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  private idEstudiante = 0;


  categorias =
    signal<Categoria[]>([]);

  apoderados =
    signal<Apoderado[]>([]);

  cargando =
    signal(true);

  guardando =
    signal(false);

  error =
    signal('');

  fechaNacimiento =
    signal('');


  edad = computed(() => {

    const fecha =
      this.fechaNacimiento();

    if (!fecha) {
      return null;
    }

    const nacimiento =
      new Date(
        fecha + 'T00:00:00'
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
  });


  formulario =
    this.fb.group({

      nombres: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      apellidos: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],

      dni: [''],

      fechaNacimiento: [
        '',
        Validators.required
      ],

      sexo: [
        '',
        Validators.required
      ],

      telefono: [''],

      fechaIngreso: [
        '',
        Validators.required
      ],

      montoMensual: [
        null as number | null,
        [
          Validators.required,
          Validators.min(0.01)
        ]
      ],

      diaPago: [
        null as number | null,
        [
          Validators.required,
          Validators.min(1),
          Validators.max(31)
        ]
      ],

      categoriaId: [
        null as number | null
      ],

      apoderadoId: [
        null as number | null
      ],

      estado: [true],

      observaciones: ['']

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
        'El identificador del estudiante no es válido.'
      );

      this.cargando.set(false);

      return;
    }

    this.idEstudiante = id;

    this.cargarCategorias();
  }


  cargarCategorias(): void {

    this.categoriaService
      .listar()
      .subscribe({

        next: (respuesta) => {

          this.categorias.set(
            respuesta
          );

          this.cargarApoderados();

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


  cargarApoderados(): void {

    this.apoderadoService
      .listar()
      .subscribe({

        next: (respuesta) => {

          this.apoderados.set(
            respuesta
          );

          this.cargarEstudiante();

        },

        error: (error) => {

          console.error(
            'Error al cargar apoderados:',
            error
          );

          this.error.set(
            'No se pudieron cargar los apoderados.'
          );

          this.cargando.set(false);

        }

      });
  }


  cargarEstudiante(): void {

    this.cargando.set(true);

    this.error.set('');

    this.estudianteService
      .buscarPorId(
        this.idEstudiante
      )
      .subscribe({

        next: (estudiante) => {

          this.formulario.patchValue({

            nombres:
              estudiante.nombres,

            apellidos:
              estudiante.apellidos,

            dni:
              estudiante.dni ?? '',

            fechaNacimiento:
              estudiante.fechaNacimiento,

            sexo:
              estudiante.sexo,

            telefono:
              estudiante.telefono ?? '',

            fechaIngreso:
              estudiante.fechaIngreso,

            montoMensual:
              estudiante.montoMensual ?? null,

            diaPago:
              estudiante.diaPago ?? null,

            categoriaId:
              estudiante.categoria?.id ?? null,

            apoderadoId:
              estudiante.apoderado?.id ?? null,

            estado:
              estudiante.estado,

            observaciones:
              estudiante.observaciones ?? ''

          });


          this.fechaNacimiento.set(
            estudiante.fechaNacimiento
          );


          if (!estudiante.categoria) {

            this.asignarCategoriaPorEdad();

          }


          this.cargando.set(false);

        },


        error: (error) => {

          console.error(
            'Error al buscar estudiante:',
            error
          );

          this.error.set(
            'No se pudo cargar el estudiante.'
          );

          this.cargando.set(false);

        }

      });
  }


  cambiarFechaNacimiento(): void {

    const fecha =
      this.formulario.controls
        .fechaNacimiento.value ?? '';

    this.fechaNacimiento.set(
      fecha
    );

    this.asignarCategoriaPorEdad();

  }


  asignarCategoriaPorEdad(): void {

    const edadActual =
      this.edad();

    if (edadActual === null) {

      this.formulario.controls
        .categoriaId
        .setValue(null);

      return;
    }


    const categoriaEncontrada =
      this.categorias().find(
        categoria =>
          categoria.estado &&
          edadActual >= categoria.edadMinima &&
          edadActual <= categoria.edadMaxima
      );


    this.formulario.controls
      .categoriaId
      .setValue(
        categoriaEncontrada?.id ?? null
      );

  }


  guardar(): void {

    if (
      this.formulario.invalid
    ) {

      this.formulario
        .markAllAsTouched();

      this.error.set(
        'Completa correctamente los campos obligatorios.'
      );

      return;

    }


    const datos =
      this.formulario.getRawValue();


    if (
      !datos.nombres ||
      !datos.apellidos ||
      !datos.fechaNacimiento ||
      !datos.sexo ||
      !datos.fechaIngreso ||
      datos.montoMensual === null||
      datos.diaPago === null
    ) {

      this.error.set(
        'Completa todos los campos obligatorios.'
      );

      return;

    }


    this.guardando.set(true);

    this.error.set('');


    const estudiante: Estudiante = {

      id:
        this.idEstudiante,

      nombres:
        datos.nombres,

      apellidos:
        datos.apellidos,

      dni:
        datos.dni || null,

      fechaNacimiento:
        datos.fechaNacimiento,

      sexo:
        datos.sexo,

      telefono:
        datos.telefono || null,

      fechaIngreso:
        datos.fechaIngreso,

      montoMensual:
        datos.montoMensual,

      diaPago:
        datos.diaPago,

      categoria:
        datos.categoriaId
          ? {
              id:
                datos.categoriaId,

              nombre:
                '',

              edadMinima:
                0,

              edadMaxima:
                0,

              estado:
                true
            }
          : null,

      apoderado:
        datos.apoderadoId
          ? {
              id:
                datos.apoderadoId,

              nombres:
                '',

              apellidos:
                ''
            }
          : null,

      estado:
        datos.estado ?? true,

      observaciones:
        datos.observaciones || null

    };


    this.estudianteService
      .actualizar(
        this.idEstudiante,
        estudiante
      )
      .subscribe({

        next: () => {

          this.guardando.set(false);

          this.router.navigate([
            '/estudiantes'
          ]);

        },


        error: (error) => {

          console.error(
            'Error al actualizar estudiante:',
            error
          );

          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'No se pudo actualizar el estudiante.'
          );

          this.guardando.set(false);

        }

      });

  }

}