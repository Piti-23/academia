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
  Gasto
} from '../models/gasto';

import {
  ResumenGastos
} from '../models/resumen-gastos';


@Injectable({
  providedIn: 'root'
})
export class GastoService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    '/api/gastos';


  listar(): Observable<Gasto[]> {

    return this.http.get<Gasto[]>(
      this.apiUrl
    );

  }


  buscarPorId(
    id: number
  ): Observable<Gasto> {

    return this.http.get<Gasto>(
      `${this.apiUrl}/${id}`
    );

  }


  crear(
    gasto: Gasto
  ): Observable<Gasto> {

    return this.http.post<Gasto>(
      this.apiUrl,
      gasto
    );

  }


  actualizar(
    id: number,
    gasto: Gasto
  ): Observable<Gasto> {

    return this.http.put<Gasto>(
      `${this.apiUrl}/${id}`,
      gasto
    );

  }


  eliminar(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }


  listarPorPeriodo(
    periodo: string
  ): Observable<Gasto[]> {

    return this.http.get<Gasto[]>(
      `${this.apiUrl}/periodo/${periodo}`
    );

  }


  obtenerResumen(
    periodo: string
  ): Observable<ResumenGastos> {

    return this.http.get<ResumenGastos>(
      `${this.apiUrl}/resumen/${periodo}`
    );

  }

}