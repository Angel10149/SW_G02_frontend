import { Routes } from '@angular/router';
import { AlertaComponent } from './pages/alerta/alerta.component';
import { InicioComponent } from './pages/inicio/inicio.component';
import { LecturaMonitoreoComponent } from './pages/lecturaMonitoreo/lecturaMonitoreo.component';
import { LecturaMonitoreoEditComponent } from './pages/lecturaMonitoreo/lecturaMonitoreoEdit/lecturaMonitoreoEdit.component';
import { PuntoAyudaComponent } from './pages/puntoAyuda/puntoAyuda.component';
import { PuntoAyudaEditComponent } from './pages/puntoAyuda/puntoAyudaEdit/puntoAyudaEdit.component';
import { RecursoAyudaComponent } from './pages/recursoAyuda/recursoAyuda.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';
import { UsuarioEditComponent } from './pages/usuario/usuarioEdit/usuarioEdit.component';

export const routes: Routes = [
  {
    path: 'pages/inicio',
    component: InicioComponent,
  },
  {
    path: 'pages/usuario',
    component: UsuarioComponent,
    children: [
      { path: 'new', component: UsuarioEditComponent },
      { path: 'edit/:id', component: UsuarioEditComponent },
    ],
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
    children: [
      { path: 'new', component: LecturaMonitoreoEditComponent },
      { path: 'edit/:id', component: LecturaMonitoreoEditComponent },
    ],
  },
  {
    path: 'pages/puntoAyuda',
    component: PuntoAyudaComponent,
    children: [
      { path: 'new', component: PuntoAyudaEditComponent },
      { path: 'edit/:id', component: PuntoAyudaEditComponent },
    ],
  },
  {
    path: '',
    redirectTo: 'pages/inicio',
    pathMatch: 'full',
  },
];
