import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  Apoderado
} from '../../../../core/models/apoderado';

import {
  ApoderadoService
} from '../../../../core/services/apoderado.service';

@Component({
  selector: 'app-lista-apoderados',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './lista-apoderados.html',
  styleUrl: './lista-apoderados.css'
})
export class ListaApoderados {

  private readonly apoderadoService =
    inject(ApoderadoService);

  apoderados =
    signal<Apoderado[]>([]);

  cargando =
    signal(false);

  error =
    signal('');


  ngOnInit(): void {
    this.cargarApoderados();
  }


  cargarApoderados(): void {

    this.cargando.set(true);

    this.error.set('');

    this.apoderadoService
      .listar()
      .subscribe({

        next: (respuesta) => {

          this.apoderados.set(
            respuesta
          );

          this.cargando.set(false);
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
}