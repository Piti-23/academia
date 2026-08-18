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
  EstudianteService
} from '../../core/services/estudiante.service';

import {
  MensualidadService
} from '../../core/services/mensualidad.service';

import {
  GastoService
} from '../../core/services/gasto.service';

import {
  RecordatoriosPago
} from '../../core/models/recordatorios-pago';

import {
  BalanceMensual
} from '../../core/models/balance-mensual';

import {
  ResumenGastos
} from '../../core/models/resumen-gastos';


@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    RouterLink,
    FormsModule
  ],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  private readonly estudianteService =
    inject(EstudianteService);

  private readonly mensualidadService =
    inject(MensualidadService);

  private readonly gastoService =
    inject(GastoService);


  estudiantesActivos =
    signal(0);


  recordatorios =
    signal<RecordatoriosPago | null>(null);


  balanceMensual =
    signal<BalanceMensual | null>(null);


  resumenGastos =
    signal<ResumenGastos | null>(null);


  periodoSeleccionado =
    signal(
      this.obtenerPeriodoActual()
    );


  cargandoFinanzas =
    signal(false);


  error =
    signal('');


  balanceFinanciero = computed(() => {

    const balance =
      this.balanceMensual();

    const gastos =
      this.resumenGastos();


    if (
      !balance ||
      !gastos
    ) {

      return 0;
    }


    return (
      Number(balance.cobrado) -
      Number(gastos.totalGastos)
    );

  });


  ngOnInit(): void {

    this.cargarEstudiantes();

    this.cargarRecordatorios();

    this.cargarFinanzas();

  }


  // =========================================================
  // ESTUDIANTES
  // =========================================================

  cargarEstudiantes(): void {

    this.estudianteService
      .listar()
      .subscribe({

        next: (estudiantes) => {

          const activos =
            estudiantes.filter(
              estudiante =>
                estudiante.estado === true
            );


          this.estudiantesActivos.set(
            activos.length
          );

        },

        error: (error) => {

          console.error(
            'Error al cargar estudiantes:',
            error
          );


          this.error.set(
            'No se pudieron cargar algunos datos del dashboard.'
          );

        }

      });

  }


  // =========================================================
  // RECORDATORIOS
  // =========================================================

  cargarRecordatorios(): void {

    this.mensualidadService
      .obtenerRecordatorios()
      .subscribe({

        next: (respuesta) => {

          this.recordatorios.set(
            respuesta
          );

        },

        error: (error) => {

          console.error(
            'Error al cargar recordatorios:',
            error
          );


          this.error.set(
            'No se pudieron cargar los recordatorios.'
          );

        }

      });

  }


  // =========================================================
  // CAMBIAR PERÍODO FINANCIERO
  // =========================================================

  cambiarPeriodo(
    periodo: string
  ): void {

    this.periodoSeleccionado.set(
      periodo
    );


    this.cargarFinanzas();

  }


  // =========================================================
  // CARGAR FINANZAS
  // =========================================================

  cargarFinanzas(): void {

    this.cargandoFinanzas.set(
      true
    );


    this.balanceMensual.set(
      null
    );


    this.resumenGastos.set(
      null
    );


    this.cargarBalanceMensual();

    this.cargarGastos();

  }


  // =========================================================
  // BALANCE DE MENSUALIDADES
  // =========================================================

  cargarBalanceMensual(): void {

    this.mensualidadService
      .obtenerBalance(
        this.periodoSeleccionado()
      )
      .subscribe({

        next: (respuesta) => {

          this.balanceMensual.set(
            respuesta
          );

          this.verificarCargaFinanzas();

        },

        error: (error) => {

          console.error(
            'Error al cargar balance mensual:',
            error
          );


          this.error.set(
            'No se pudo cargar el balance mensual.'
          );


          this.cargandoFinanzas.set(
            false
          );

        }

      });

  }


  // =========================================================
  // GASTOS DEL PERÍODO
  // =========================================================

  cargarGastos(): void {

    this.gastoService
      .obtenerResumen(
        this.periodoSeleccionado()
      )
      .subscribe({

        next: (respuesta) => {

          this.resumenGastos.set(
            respuesta
          );

          this.verificarCargaFinanzas();

        },

        error: (error) => {

          console.error(
            'Error al cargar gastos:',
            error
          );


          this.error.set(
            'No se pudo cargar el resumen de gastos.'
          );


          this.cargandoFinanzas.set(
            false
          );

        }

      });

  }


  // =========================================================
  // FINALIZAR CARGA FINANCIERA
  // =========================================================

  private verificarCargaFinanzas(): void {

    if (
      this.balanceMensual() &&
      this.resumenGastos()
    ) {

      this.cargandoFinanzas.set(
        false
      );

    }

  }


  // =========================================================
  // PERÍODO ACTUAL
  // =========================================================

  private obtenerPeriodoActual(): string {

    const fecha =
      new Date();


    const meses = [
      'ENERO',
      'FEBRERO',
      'MARZO',
      'ABRIL',
      'MAYO',
      'JUNIO',
      'JULIO',
      'AGOSTO',
      'SEPTIEMBRE',
      'OCTUBRE',
      'NOVIEMBRE',
      'DICIEMBRE'
    ];


    return (
      `${meses[fecha.getMonth()]}-${fecha.getFullYear()}`
    );

  }

}