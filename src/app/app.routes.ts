import { Routes } from '@angular/router';
import { AlertaComponent } from './pages/alerta/alerta.component';
import { InicioComponent } from './pages/inicio/inicio.component';
import { LecturaMonitoreoComponent } from './pages/lecturaMonitoreo/lecturaMonitoreo.component';
import { PuntoAyudaComponent } from './pages/puntoAyuda/puntoAyuda.component';
import { RecursoAyudaComponent } from './pages/recursoAyuda/recursoAyuda.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';

export const routes: Routes = [
  {
    path: 'pages/inicio',
    component: InicioComponent,
  },
  {
    path: 'pages/usuario',
    component: UsuarioComponent,
  },
  {
    path: 'pages/alerta',
    component: AlertaComponent,
  },
  {
    path: 'pages/recursoAyuda',
    component: RecursoAyudaComponent,
  },
  {
    path: 'pages/lecturaMonitoreo',
    component: LecturaMonitoreoComponent,
  },
  {
    path: 'pages/puntoAyuda',
    component: PuntoAyudaComponent,
  },
  {
    path: '',
    redirectTo: 'pages/inicio',
    pathMatch: 'full',
  },
];
