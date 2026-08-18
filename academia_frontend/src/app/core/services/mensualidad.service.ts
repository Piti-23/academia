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
  Mensualidad
} from '../models/mensualidad';

import {
  BalanceMensual
} from '../models/balance-mensual';

import {
  RecordatoriosPago
} from '../models/recordatorios-pago';


@Injectable({
  providedIn: 'root'
})
export class MensualidadService {

  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    '/api/mensualidades';

    obtenerRecordatorios(): Observable<RecordatoriosPago> {

    return this.http.get<RecordatoriosPago>(
        `${this.apiUrl}/recordatorios`
    );

    }

    listar(): Observable<Mensualidad[]> {

    return this.http.get<Mensualidad[]>(
      this.apiUrl
    );
  }


  buscarPorId(
    id: number
  ): Observable<Mensualidad> {

    return this.http.get<Mensualidad>(
      `${this.apiUrl}/${id}`
    );
  }


  listarPorEstudiante(
    estudianteId: number
  ): Observable<Mensualidad[]> {

    return this.http.get<Mensualidad[]>(
      `${this.apiUrl}/estudiante/${estudianteId}`
    );
  }


  listarPorPeriodo(
    periodo: string
  ): Observable<Mensualidad[]> {

    return this.http.get<Mensualidad[]>(
      `${this.apiUrl}/periodo/${periodo}`
    );
  }


  obtenerBalance(
    periodo: string
  ): Observable<BalanceMensual> {

    return this.http.get<BalanceMensual>(
      `${this.apiUrl}/balance/${periodo}`
    );
  }


  generar(
    periodo: string
  ): Observable<{
    periodo: string;
    estudiantesActivos: number;
    generadas: number;
    yaExistentes: number;
    sinMonto: number;
    sinDiaPago: number;
    totalGenerado: number;
  }> {

    return this.http.post<{
      periodo: string;
      estudiantesActivos: number;
      generadas: number;
      yaExistentes: number;
      sinMonto: number;
      sinDiaPago: number;
      totalGenerado: number;
    }>(
      `${this.apiUrl}/generar`,
      {
        periodo
      }
    );
  }


  crear(
    mensualidad: Mensualidad
  ): Observable<Mensualidad> {

    return this.http.post<Mensualidad>(
      this.apiUrl,
      mensualidad
    );
  }


  actualizar(
    id: number,
    mensualidad: Mensualidad
  ): Observable<Mensualidad> {

    return this.http.put<Mensualidad>(
      `${this.apiUrl}/${id}`,
      mensualidad
    );
  }

}