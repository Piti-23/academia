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
  Gasto
} from '../../../../core/models/gasto';

import {
  GastoService
} from '../../../../core/services/gasto.service';


@Component({
  selector: 'app-detalle-categoria-gasto',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './detalle-categoria-gasto.html',
  styleUrl: './detalle-categoria-gasto.css'
})
export class DetalleCategoriaGasto {

  private readonly route =
    inject(ActivatedRoute);

  private readonly gastoService =
    inject(GastoService);


  categoria =
    signal('');

  periodo =
    signal('');

  gastos =
    signal<Gasto[]>([]);

  cargando =
    signal(true);

  error =
    signal('');


  gastosCategoria = computed(() => {

    return this.gastos()
      .filter(
        gasto =>
          gasto.categoria
            ?.trim()
            .toUpperCase() ===
          this.categoria()
            .trim()
            .toUpperCase()
      )
      .sort(
        (a, b) =>
          b.fecha.localeCompare(
            a.fecha
          )
      );

  });


  totalCategoria = computed(() => {

    return this.gastosCategoria()
      .reduce(
        (total, gasto) =>
          total + Number(gasto.monto),
        0
      );

  });


  ngOnInit(): void {

    const categoria =
      this.route.snapshot.paramMap.get(
        'categoria'
      );

    const periodo =
      this.route.snapshot.paramMap.get(
        'periodo'
      );


    if (
      !categoria ||
      !periodo
    ) {

      this.error.set(
        'La categoría o el período no son válidos.'
      );

      this.cargando.set(false);

      return;
    }


    this.categoria.set(
      categoria
        .trim()
        .toUpperCase()
    );


    this.periodo.set(
      periodo
        .trim()
        .toUpperCase()
    );


    this.cargarGastos();

  }


  cargarGastos(): void {

    this.cargando.set(true);

    this.error.set('');


    this.gastoService
      .listarPorPeriodo(
        this.periodo()
      )
      .subscribe({

        next: (respuesta) => {

          this.gastos.set(
            respuesta
          );

          this.cargando.set(false);

        },

        error: (error) => {

          console.error(
            'Error al cargar gastos de la categoría:',
            error
          );


          this.error.set(
            'No se pudieron cargar los gastos de la categoría.'
          );


          this.cargando.set(false);

        }

      });

  }

}