import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import {
  inject
} from '@angular/core';

import {
  Router
} from '@angular/router';

import {
  catchError,
  throwError
} from 'rxjs';

import {
  AuthService
} from '../services/auth.service';


export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const authService =
      inject(AuthService);

    const router =
      inject(Router);


    const token =
      authService.obtenerToken();


    const esRutaAuth =
      req.url.includes(
        '/api/auth/'
      );


    let request =
      req;


    if (
      token &&
      !esRutaAuth
    ) {

      request =
        req.clone({

          setHeaders: {

            Authorization:
              `Bearer ${token}`

          }

        });

    }


    return next(
      request
    )
      .pipe(

        catchError(
          (
            error:
              HttpErrorResponse
          ) => {

            /*
             * Si el backend responde 401,
             * la sesión ya no es válida.
             */
            if (
              error.status === 401 &&
              !esRutaAuth
            ) {

              authService.logout();


              router.navigate([
                '/login'
              ]);

            }


            return throwError(
              () => error
            );

          }
        )

      );

  };