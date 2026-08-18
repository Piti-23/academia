import {
  Routes
} from '@angular/router';

import {
  authGuard
} from './core/guards/auth.guard';


export const routes: Routes = [


  // =========================================================
  // RUTA INICIAL
  // =========================================================

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },


  // =========================================================
  // LOGIN - RUTA PÚBLICA
  // =========================================================

  {
    path: 'login',

    loadComponent: () =>
      import(
        './features/auth/pages/login/login'
      ).then(
        m => m.Login
      )
  },


  // =========================================================
  // INICIO / DASHBOARD
  // =========================================================

  {
    path: 'inicio',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/dashboard/dashboard'
      ).then(
        m => m.Dashboard
      )
  },


  // =========================================================
  // ESTUDIANTES
  // =========================================================

  {
    path: 'estudiantes',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/estudiantes/pages/lista-estudiantes'
      ).then(
        m => m.ListaEstudiantes
      )
  },


  {
    path: 'estudiantes/nuevo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/estudiantes/pages/nuevo-estudiante/nuevo-estudiante'
      ).then(
        m => m.NuevoEstudiante
      )
  },


  {
    path: 'estudiantes/editar/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/estudiantes/pages/editar-estudiante/editar-estudiante'
      ).then(
        m => m.EditarEstudiante
      )
  },


  // =========================================================
  // CATEGORÍAS
  // =========================================================

  {
    path: 'categorias',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/categorias/pages/lista-categorias/lista-categorias'
      ).then(
        m => m.ListaCategorias
      )
  },


  {
    path: 'categorias/nueva',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/categorias/pages/nueva-categoria/nueva-categoria'
      ).then(
        m => m.NuevaCategoria
      )
  },


  {
    path: 'categorias/editar/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/categorias/pages/editar-categoria/editar-categoria'
      ).then(
        m => m.EditarCategoria
      )
  },


  {
    path: 'categorias/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/categorias/pages/detalle-categoria/detalle-categoria'
      ).then(
        m => m.DetalleCategoria
      )
  },


  // =========================================================
  // APODERADOS
  // =========================================================

  {
    path: 'apoderados',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/apoderados/pages/lista-apoderados/lista-apoderados'
      ).then(
        m => m.ListaApoderados
      )
  },


  {
    path: 'apoderados/nuevo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/apoderados/pages/nuevo-apoderado/nuevo-apoderado'
      ).then(
        m => m.NuevoApoderado
      )
  },


  {
    path: 'apoderados/editar/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/apoderados/pages/editar-apoderado/editar-apoderado'
      ).then(
        m => m.EditarApoderado
      )
  },


  {
    path: 'apoderados/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/apoderados/pages/detalle-apoderado/detalle-apoderado'
      ).then(
        m => m.DetalleApoderado
      )
  },


  // =========================================================
  // MENSUALIDADES
  // =========================================================

  {
    path: 'mensualidades',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/lista-mensualidades/lista-mensualidades'
      ).then(
        m => m.ListaMensualidades
      )
  },


  {
    path: 'mensualidades/pendientes/:periodo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/mensualidades-pendientes/mensualidades-pendientes'
      ).then(
        m => m.MensualidadesPendientes
      )
  },


  {
    path: 'mensualidades/vencidas/:periodo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/mensualidades-vencidas/mensualidades-vencidas'
      ).then(
        m => m.MensualidadesVencidas
      )
  },


  {
    path: 'mensualidades/pagadas/:periodo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/mensualidades-pagadas/mensualidades-pagadas'
      ).then(
        m => m.MensualidadesPagadas
      )
  },


  {
    path: 'mensualidades/registrar-pago/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/registrar-pago/registrar-pago'
      ).then(
        m => m.RegistrarPago
      )
  },


  {
    path: 'mensualidades/estudiante/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/historial-mensualidades/historial-mensualidades'
      ).then(
        m => m.HistorialMensualidades
      )
  },


  // =========================================================
  // PAGOS
  // =========================================================

  {
    path: 'pagos',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/pagos/pages/lista-pagos/lista-pagos'
      ).then(
        m => m.ListaPagos
      )
  },


  {
    path: 'pagos/nuevo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/pagos/pages/nuevo-pago/nuevo-pago'
      ).then(
        m => m.NuevoPago
      )
  },


  {
    path: 'pagos/pendientes',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/pagos/pages/pagos-pendientes/pagos-pendientes'
      ).then(
        m => m.PagosPendientes
      )
  },


  {
    path: 'pagos/vencidos',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/pagos/pages/pagos-vencidos/pagos-vencidos'
      ).then(
        m => m.PagosVencidos
      )
  },


  {
    path: 'pagos/pagados',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/pagos/pages/pagos-pagados/pagos-pagados'
      ).then(
        m => m.PagosPagados
      )
  },


  // =========================================================
  // GASTOS
  // =========================================================

  {
    path: 'gastos',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/gastos/pages/lista-gastos/lista-gastos'
      ).then(
        m => m.ListaGastos
      )
  },


  {
    path: 'gastos/nuevo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/gastos/pages/nuevo-gasto/nuevo-gasto'
      ).then(
        m => m.NuevoGasto
      )
  },


  {
    path: 'gastos/editar/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/gastos/pages/editar-gasto/editar-gasto'
      ).then(
        m => m.EditarGasto
      )
  },


  {
    path: 'gastos/categoria/:categoria/:periodo',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/gastos/pages/detalle-categoria-gasto/detalle-categoria-gasto'
      ).then(
        m => m.DetalleCategoriaGasto
      )
  },


  // =========================================================
  // RECORDATORIOS
  // =========================================================

  {
    path: 'recordatorios',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/recordatorios/pages/lista-recordatorios/lista-recordatorios'
      ).then(
        m => m.ListaRecordatorios
      )
  },

  {
    path: 'mensualidades/comprobante/:id',

    canActivate: [
      authGuard
    ],

    loadComponent: () =>
      import(
        './features/mensualidades/pages/comprobante-pago/comprobante-pago'
      ).then(
        m => m.ComprobantePago
      )
  },


  // =========================================================
  // RUTA NO ENCONTRADA
  // =========================================================

  {
    path: '**',
    redirectTo: 'login'
  }


];