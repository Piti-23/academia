import {
  Component,
  computed,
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
  Gasto
} from '../../../../core/models/gasto';

import {
  ResumenGastos
} from '../../../../core/models/resumen-gastos';

import {
  GastoService
} from '../../../../core/services/gasto.service';


@Component({
  selector: 'app-lista-gastos',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './lista-gastos.html',
  styleUrl: './lista-gastos.css'
})
export class ListaGastos {

  private readonly gastoService =
    inject(GastoService);


  periodoSeleccionado =
    signal('AGOSTO-2026');


  gastos =
    signal<Gasto[]>([]);


  resumen =
    signal<ResumenGastos | null>(null);


  /*
   * Construye automáticamente
   * las tarjetas de categorías
   * a partir del resumen recibido
   * desde Spring Boot.
   */
  categorias = computed(() => {

    const resumenActual =
      this.resumen();


    if (!resumenActual) {

      return [];

    }


    return Object.entries(
      resumenActual.totalPorCategoria
    )
      .map(
        ([categoria, total]) => ({

          categoria,

          total,

          cantidad:
            resumenActual
              .cantidadPorCategoria[categoria] ?? 0

        })
      )
      .sort(
        (a, b) =>
          b.total - a.total
      );

  });


  cargando =
    signal(true);


  eliminandoId =
    signal<number | null>(null);


  error =
    signal('');


  ngOnInit(): void {

    this.cargarDatos();

  }


  // =========================================================
  // CAMBIAR PERÍODO
  // =========================================================

  cambiarPeriodo(
    periodo: string
  ): void {

    this.periodoSeleccionado.set(
      periodo
    );


    this.cargarDatos();

  }


  // =========================================================
  // CARGAR GASTOS + RESUMEN
  // =========================================================

  cargarDatos(): void {

    this.cargarGastos();

    this.cargarResumen();

  }


  // =========================================================
  // CARGAR LISTA DE GASTOS DEL PERÍODO
  // =========================================================

  cargarGastos(): void {

    this.cargando.set(
      true
    );


    this.error.set(
      ''
    );


    this.gastoService
      .listarPorPeriodo(
        this.periodoSeleccionado()
      )
      .subscribe({

        next: (respuesta) => {

          /*
           * Ordenamos por fecha,
           * del gasto más reciente
           * al más antiguo.
           */
          const ordenados =
            [...respuesta]
              .sort(
                (a, b) =>
                  b.fecha.localeCompare(
                    a.fecha
                  )
              );


          this.gastos.set(
            ordenados
          );


          this.cargando.set(
            false
          );

        },


        error: (error) => {

          console.error(
            'Error al cargar gastos:',
            error
          );


          this.error.set(
            'No se pudieron cargar los gastos.'
          );


          this.cargando.set(
            false
          );

        }

      });

  }


  // =========================================================
  // CARGAR RESUMEN DEL PERÍODO
  // =========================================================

  cargarResumen(): void {

    this.gastoService
      .obtenerResumen(
        this.periodoSeleccionado()
      )
      .subscribe({

        next: (respuesta) => {

          this.resumen.set(
            respuesta
          );

        },


        error: (error) => {

          console.error(
            'Error al cargar resumen de gastos:',
            error
          );


          /*
           * Limpiamos el resumen
           * para no mostrar datos
           * del período anterior.
           */
          this.resumen.set(
            null
          );

        }

      });

  }


  // =========================================================
  // ELIMINAR GASTO
  // =========================================================

  eliminar(
    gasto: Gasto
  ): void {

    if (!gasto.id) {

      return;

    }


    const confirmado =
      window.confirm(
        `¿Deseas eliminar el gasto "${gasto.concepto}"?`
      );


    if (!confirmado) {

      return;

    }


    this.eliminandoId.set(
      gasto.id
    );


    this.error.set(
      ''
    );


    this.gastoService
      .eliminar(
        gasto.id
      )
      .subscribe({

        next: () => {

          this.eliminandoId.set(
            null
          );


          /*
           * Volvemos a consultar tanto
           * la lista como el resumen
           * para actualizar:
           *
           * - total general
           * - cantidad
           * - total por categoría
           * - cantidad por categoría
           */
          this.cargarDatos();

        },


        error: (error) => {

          console.error(
            'Error al eliminar gasto:',
            error
          );


          this.error.set(
            'No se pudo eliminar el gasto.'
          );


          this.eliminandoId.set(
            null
          );

        }

      });

  }

}