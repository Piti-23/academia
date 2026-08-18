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
  Estudiante
} from '../../../../core/models/estudiante';

import {
  Mensualidad
} from '../../../../core/models/mensualidad';

import {
  EstudianteService
} from '../../../../core/services/estudiante.service';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';


@Component({
  selector: 'app-historial-mensualidades',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './historial-mensualidades.html',
  styleUrl: './historial-mensualidades.css'
})
export class HistorialMensualidades {

  private readonly route =
    inject(ActivatedRoute);

  private readonly estudianteService =
    inject(EstudianteService);

  private readonly mensualidadService =
    inject(MensualidadService);


  estudiante =
    signal<Estudiante | null>(null);

  mensualidades =
    signal<Mensualidad[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  pagadas = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'PAGADO'
      );

  });


  pendientes = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'PENDIENTE'
      );

  });


  vencidas = computed(() => {

    return this.mensualidades()
      .filter(
        mensualidad =>
          mensualidad.estado === 'VENCIDO'
      );

  });


  totalPagado = computed(() => {

    return this.pagadas()
      .reduce(
        (total, mensualidad) =>
          total + Number(mensualidad.monto),
        0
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

    return this.vencidas()
      .reduce(
        (total, mensualidad) =>
          total + Number(mensualidad.monto),
        0
      );

  });


  porCobrar = computed(() => {

    return (
      this.totalPendiente() +
      this.totalVencido()
    );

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
        'El estudiante seleccionado no es válido.'
      );

      this.cargando.set(false);

      return;
    }


    this.cargarEstudiante(
      id
    );

  }


  cargarEstudiante(
    id: number
  ): void {

    this.estudianteService
      .buscarPorId(
        id
      )
      .subscribe({

        next: (respuesta) => {

          this.estudiante.set(
            respuesta
          );

          this.cargarMensualidades(
            id
          );

        },

        error: (error) => {

          console.error(
            'Error al cargar estudiante:',
            error
          );


          this.error.set(
            'No se pudo cargar el estudiante.'
          );


          this.cargando.set(false);

        }

      });

  }


  cargarMensualidades(
    estudianteId: number
  ): void {

    this.mensualidadService
      .listarPorEstudiante(
        estudianteId
      )
      .subscribe({

        next: (respuesta) => {

          const ordenadas =
            [...respuesta]
              .sort(
                (a, b) =>
                  b.fechaVencimiento
                    .localeCompare(
                      a.fechaVencimiento
                    )
              );


          this.mensualidades.set(
            ordenadas
          );


          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar mensualidades:',
            error
          );


          this.error.set(
            'No se pudo cargar el historial de mensualidades.'
          );


          this.cargando.set(false);

        }

      });

  }

}