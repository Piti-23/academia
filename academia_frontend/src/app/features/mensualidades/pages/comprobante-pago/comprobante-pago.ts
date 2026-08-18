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
  Mensualidad
} from '../../../../core/models/mensualidad';

import {
  MensualidadService
} from '../../../../core/services/mensualidad.service';

import jsPDF from 'jspdf';

import html2canvas from 'html2canvas';


@Component({
  selector: 'app-comprobante-pago',
  standalone: true,

  imports: [
    RouterLink
  ],

  templateUrl: './comprobante-pago.html',
  styleUrl: './comprobante-pago.css'
})
export class ComprobantePago {

  private readonly route =
    inject(ActivatedRoute);

  private readonly mensualidadService =
    inject(MensualidadService);


  mensualidad =
    signal<Mensualidad | null>(null);

  cargando =
    signal(true);

  generandoPdf =
    signal(false);

  error =
    signal('');


  numeroComprobante = computed(() => {

    const datos =
      this.mensualidad();

    if (
      !datos ||
      datos.id == null
    ) {

      return '000000';

    }


    return String(
      datos.id
    ).padStart(
      6,
      '0'
    );

  });


  ngOnInit(): void {

    const idTexto =
      this.route
        .snapshot
        .paramMap
        .get(
          'id'
        );


    if (!idTexto) {

      this.error.set(
        'El comprobante no es válido.'
      );

      this.cargando.set(
        false
      );

      return;
    }


    const id =
      Number(
        idTexto
      );


    if (
      Number.isNaN(id) ||
      id <= 0
    ) {

      this.error.set(
        'El identificador del comprobante no es válido.'
      );

      this.cargando.set(
        false
      );

      return;
    }


    this.cargarMensualidad(
      id
    );

  }


  cargarMensualidad(
    id: number
  ): void {

    this.cargando.set(
      true
    );

    this.error.set(
      ''
    );


    this.mensualidadService
      .buscarPorId(
        id
      )
      .subscribe({

        next: (respuesta) => {

          if (
            respuesta.estado !== 'PAGADO' ||
            !respuesta.fechaPago
          ) {

            this.error.set(
              'Esta mensualidad todavía no tiene un pago registrado.'
            );

            this.cargando.set(
              false
            );

            return;
          }


          this.mensualidad.set(
            respuesta
          );


          this.cargando.set(
            false
          );

        },


        error: (error) => {

          console.error(
            'Error al cargar comprobante:',
            error
          );


          if (
            error.status === 404
          ) {

            this.error.set(
              'La mensualidad no existe.'
            );

          } else {

            this.error.set(
              'No se pudo cargar el comprobante.'
            );

          }


          this.cargando.set(
            false
          );

        }

      });

  }


  // =========================================================
  // IMPRIMIR
  // =========================================================

  imprimir(): void {

    window.print();

  }


  // =========================================================
  // DESCARGAR PDF
  // =========================================================

  async descargarPdf(): Promise<void> {

    const elemento =
      document.getElementById(
        'comprobante-pdf'
      );


    if (!elemento) {

      this.error.set(
        'No se encontró el comprobante para generar el PDF.'
      );

      return;
    }


    const pago =
      this.mensualidad();


    if (!pago) {

      return;
    }


    try {

      this.generandoPdf.set(
        true
      );


      const canvas =
        await html2canvas(
          elemento,
          {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff'
          }
        );


      const imagen =
        canvas.toDataURL(
          'image/png'
        );


      const pdf =
        new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });


      const anchoPagina =
        210;


      const altoPagina =
        297;


      const margen =
        12;


      const anchoDisponible =
        anchoPagina -
        (margen * 2);


      const proporcion =
        canvas.height /
        canvas.width;


      const altoImagen =
        anchoDisponible *
        proporcion;


      if (
        altoImagen <=
        altoPagina -
        (margen * 2)
      ) {

        pdf.addImage(
          imagen,
          'PNG',
          margen,
          margen,
          anchoDisponible,
          altoImagen
        );

      } else {

        /*
         * Si por algún motivo el comprobante
         * es más alto que una página A4,
         * lo ajustamos para que no se corte.
         */

        const altoDisponible =
          altoPagina -
          (margen * 2);


        const anchoAjustado =
          altoDisponible /
          proporcion;


        const margenHorizontal =
          (
            anchoPagina -
            anchoAjustado
          ) / 2;


        pdf.addImage(
          imagen,
          'PNG',
          margenHorizontal,
          margen,
          anchoAjustado,
          altoDisponible
        );

      }


      const nombreAlumno =
        `${pago.estudiante.nombres}-${pago.estudiante.apellidos}`
          .trim()
          .replace(/\s+/g, '-')
          .replace(
            /[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ-]/g,
            ''
          );


      const nombreArchivo =
        `CYC-HOOPS-Comprobante-${this.numeroComprobante()}-${nombreAlumno}-${pago.periodo}.pdf`;


      pdf.save(
        nombreArchivo
      );

    } catch (error) {

      console.error(
        'Error al generar PDF:',
        error
      );


      this.error.set(
        'No se pudo generar el comprobante PDF.'
      );

    } finally {

      this.generandoPdf.set(
        false
      );

    }

  }

  private esperarImagenes(
    elemento: HTMLElement
  ): Promise<void[]> {

    const imagenes =
      Array.from(
        elemento.querySelectorAll(
          'img'
        )
      );


    return Promise.all(
      imagenes.map(
        imagen => {

          if (
            imagen.complete &&
            imagen.naturalWidth > 0
          ) {

            return Promise.resolve();

          }


          return new Promise<void>(
            resolve => {

              imagen.onload =
                () => resolve();

              imagen.onerror =
                () => resolve();

            }
          );

        }
      )
    );

  }

}