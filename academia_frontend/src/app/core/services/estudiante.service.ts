import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Estudiante } from '../models/estudiante';

@Injectable({
  providedIn: 'root'
})
export class EstudianteService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/estudiantes';

  listar(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(
      this.apiUrl
    );
  }

  buscarPorId(id: number): Observable<Estudiante> {
    return this.http.get<Estudiante>(
      `${this.apiUrl}/${id}`
    );
  }

  crear(estudiante: Estudiante): Observable<Estudiante> {
    return this.http.post<Estudiante>(
      this.apiUrl,
      estudiante
    );
  }

  actualizar(
    id: number,
    estudiante: Estudiante
  ): Observable<Estudiante> {

    return this.http.put<Estudiante>(
      `${this.apiUrl}/${id}`,
      estudiante
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}