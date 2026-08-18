import {
  Injectable,
  signal
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable,
  tap
} from 'rxjs';

import {
  LoginRequest
} from '../models/login-request';

import {
  LoginResponse
} from '../models/login-response';


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = '/api/auth';


  usuarioActual =
    signal<LoginResponse | null>(
      this.obtenerUsuarioGuardado()
    );


  constructor(
    private readonly http: HttpClient
  ) {

    /*
     * Si al iniciar Angular el token
     * existe pero ya venció,
     * limpiamos la sesión.
     */
    if (
      this.tokenExpirado()
    ) {

      this.logout();

    }

  }


  // =========================================================
  // LOGIN
  // =========================================================

  login(
    datos: LoginRequest
  ): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        datos
      )
      .pipe(

        tap(
          respuesta => {

            localStorage.setItem(
              'token',
              respuesta.token
            );


            localStorage.setItem(
              'usuario',
              JSON.stringify(
                respuesta
              )
            );


            this.usuarioActual.set(
              respuesta
            );

          }
        )

      );

  }


  // =========================================================
  // OBTENER TOKEN
  // =========================================================

  obtenerToken(): string | null {

    return localStorage.getItem(
      'token'
    );

  }


  // =========================================================
  // VERIFICAR SESIÓN
  // =========================================================

  estaAutenticado(): boolean {

    const token =
      this.obtenerToken();


    if (!token) {

      return false;

    }


    if (
      this.tokenExpirado()
    ) {

      this.logout();

      return false;

    }


    return true;

  }


  // =========================================================
  // VERIFICAR SI TOKEN EXPIRÓ
  // =========================================================

  tokenExpirado(): boolean {

    const token =
      this.obtenerToken();


    if (!token) {

      return true;

    }


    try {

      const partes =
        token.split('.');


      if (
        partes.length !== 3
      ) {

        return true;

      }


      const payload =
        JSON.parse(
          this.decodificarBase64Url(
            partes[1]
          )
        );


      if (
        !payload.exp
      ) {

        return true;

      }


      const expiracion =
        payload.exp * 1000;


      return (
        Date.now() >=
        expiracion
      );

    } catch {

      return true;

    }

  }


  // =========================================================
  // CERRAR SESIÓN
  // =========================================================

  logout(): void {

    localStorage.removeItem(
      'token'
    );


    localStorage.removeItem(
      'usuario'
    );


    this.usuarioActual.set(
      null
    );

  }


  // =========================================================
  // RECUPERAR USUARIO
  // =========================================================

  private obtenerUsuarioGuardado():
    LoginResponse | null {

    const usuario =
      localStorage.getItem(
        'usuario'
      );


    if (!usuario) {

      return null;

    }


    try {

      return JSON.parse(
        usuario
      ) as LoginResponse;

    } catch {

      return null;

    }

  }


  // =========================================================
  // DECODIFICAR JWT
  // =========================================================

  private decodificarBase64Url(
    valor: string
  ): string {

    let base64 =
      valor
        .replace(/-/g, '+')
        .replace(/_/g, '/');


    while (
      base64.length % 4
    ) {

      base64 += '=';

    }


    return decodeURIComponent(
      Array.prototype
        .map
        .call(
          atob(base64),
          (caracter: string) =>
            '%' +
            (
              '00' +
              caracter
                .charCodeAt(0)
                .toString(16)
            )
              .slice(-2)
        )
        .join('')
    );

  }

}