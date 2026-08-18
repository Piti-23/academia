import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  AuthService
} from '../../../../core/services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private readonly fb =
    inject(FormBuilder);

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);


  cargando =
    signal(false);

  error =
    signal('');


  formulario =
    this.fb.group({

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      password: [
        '',
        Validators.required
      ]

    });


  iniciarSesion(): void {

    if (this.formulario.invalid) {

      this.formulario
        .markAllAsTouched();

      return;
    }


    const datos =
      this.formulario.getRawValue();


    if (
      !datos.email ||
      !datos.password
    ) {

      return;
    }


    this.cargando.set(true);

    this.error.set('');


    this.authService
      .login({
        email:
          datos.email.trim(),

        password:
          datos.password
      })
      .subscribe({

        next: () => {

          this.cargando.set(false);

          this.router.navigate([
            '/inicio'
          ]);

        },

        error: (error) => {

          console.error(
            'Error al iniciar sesión:',
            error
          );


          this.error.set(
            typeof error.error === 'string'
              ? error.error
              : 'Correo o contraseña incorrectos.'
          );


          this.cargando.set(false);

        }

      });

  }

}