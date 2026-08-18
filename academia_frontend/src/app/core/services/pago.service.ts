import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import {
  Pago
} from '../models/pago';


@Injectable({
  providedIn: 'root'
})
export class PagoService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    '/api/pagos';


  listar(): Observable<Pago[]> {

    return this.http.get<Pago[]>(
      this.apiUrl
    );
  }


  buscarPorId(
    id: number
  ): Observable<Pago> {

    return this.http.get<Pago>(
      `${this.apiUrl}/${id}`
    );
  }


  listarPorEstudiante(
    estudianteId: number
  ): Observable<Pago[]> {

    return this.http.get<Pago[]>(
      `${this.apiUrl}/estudiante/${estudianteId}`
    );
  }


  crear(
    pago: Pago
  ): Observable<Pago> {

    return this.http.post<Pago>(
      this.apiUrl,
      pago
    );
  }


  actualizar(
    id: number,
    pago: Pago
  ): Observable<Pago> {

    return this.http.put<Pago>(
      `${this.apiUrl}/${id}`,
      pago
    );
  }

}