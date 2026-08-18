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
  Apoderado
} from '../models/apoderado';


@Injectable({
  providedIn: 'root'
})
export class ApoderadoService {

  private readonly http =
    inject(HttpClient);


  private readonly apiUrl =
    '/api/apoderados';


  listar(): Observable<Apoderado[]> {

    return this.http.get<Apoderado[]>(
      this.apiUrl
    );

  }


  buscarPorId(
    id: number
  ): Observable<Apoderado> {

    return this.http.get<Apoderado>(
      `${this.apiUrl}/${id}`
    );

  }


  crear(
    apoderado: Apoderado
  ): Observable<Apoderado> {

    return this.http.post<Apoderado>(
      this.apiUrl,
      apoderado
    );

  }


  actualizar(
    id: number,
    apoderado: Apoderado
  ): Observable<Apoderado> {

    return this.http.put<Apoderado>(
      `${this.apiUrl}/${id}`,
      apoderado
    );

  }


  eliminar(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );

  }

}