import { Routes } from '@angular/router';
import { AlertaComponent } from './pages/alerta/alerta.component';
import { RecursoAyudaComponent } from './pages/recursoAyuda/recursoAyuda.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';

export const routes: Routes = [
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
    path: '',
    redirectTo: 'pages/usuario',
    pathMatch: 'full',
  },
];
