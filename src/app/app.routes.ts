import { Routes } from '@angular/router';
import { AlertaComponent } from './pages/alerta/alerta.component';
import { AlertaEditComponent } from './pages/alerta/alertaEdit/alertaEdit.component';
import { BrigadaComponent } from './pages/brigada/brigada.component';
import { BrigadaEditComponent } from './pages/brigada/brigada-edit/brigada-edit.component';
import { EstacionMonitoreoComponent } from './pages/estacionMonitoreo/estacionMonitoreo.component';
import { EstacionMonitoreoEditComponent } from './pages/estacionMonitoreo/estacionMonitoreoEdit/estacionMonitoreoEdit.component';
import { InicioComponent } from './pages/inicio/inicio.component';
import { LecturaMonitoreoComponent } from './pages/lecturaMonitoreo/lecturaMonitoreo.component';
import { LecturaMonitoreoEditComponent } from './pages/lecturaMonitoreo/lecturaMonitoreoEdit/lecturaMonitoreoEdit.component';
import { PuntoAyudaComponent } from './pages/puntoAyuda/puntoAyuda.component';
import { PuntoAyudaEditComponent } from './pages/puntoAyuda/puntoAyudaEdit/puntoAyudaEdit.component';
import { RecursoAyudaComponent } from './pages/recursoAyuda/recursoAyuda.component';
import { RecursoAyudaEditComponent } from './pages/recursoAyuda/recursoAyudaEdit/recursoAyudaEdit.component';
import { ReporteIncidenteComponent } from './pages/reporteIncidente/reporteIncidente.component';
import { ReporteIncidenteEditComponent } from './pages/reporteIncidente/reporteIncidente-edit/reporteIncidente-edit.component';
import { TipoRiesgoComponent } from './pages/tipoRiesgo/tipoRiesgo.component';
import { TipoRiesgoEditComponent } from './pages/tipoRiesgo/tipoRiesgo-edit/tipoRiesgo-edit.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';
import { UsuarioEditComponent } from './pages/usuario/usuarioEdit/usuarioEdit.component';
import { VoluntarioComponent } from './pages/voluntario/voluntario.component';
import { VoluntarioEditComponent } from './pages/voluntario/voluntario-edit/voluntario-edit.component';
import { ZonaRiesgoComponent } from './pages/zonaRiesgo/zonaRiesgo.component';
import { ZonaRiesgoEditComponent } from './pages/zonaRiesgo/zonaRiesgoEdit/zonaRiesgoEdit.component';

export const routes: Routes = [
  {
    path: 'pages/inicio',
    component: InicioComponent,
  },
  {
    path: 'pages/zonaRiesgo',
    component: ZonaRiesgoComponent,
    children: [
      { path: 'new', component: ZonaRiesgoEditComponent },
      { path: 'edit/:id', component: ZonaRiesgoEditComponent },
    ],
  },
  {
    path: 'pages/tipoRiesgo',
    component: TipoRiesgoComponent,
    children: [
      { path: 'new', component: TipoRiesgoEditComponent },
      { path: 'edit/:id', component: TipoRiesgoEditComponent },
    ],
  },
  {
    path: 'pages/estacionMonitoreo',
    component: EstacionMonitoreoComponent,
    children: [
      { path: 'new', component: EstacionMonitoreoEditComponent },
      { path: 'edit/:id', component: EstacionMonitoreoEditComponent },
    ],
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
    path: 'pages/alerta',
    component: AlertaComponent,
    children: [
      { path: 'new', component: AlertaEditComponent },
      { path: 'edit/:id', component: AlertaEditComponent },
    ],
  },
  {
    path: 'pages/reporteIncidente',
    component: ReporteIncidenteComponent,
    children: [
      { path: 'new', component: ReporteIncidenteEditComponent },
      { path: 'edit/:id', component: ReporteIncidenteEditComponent },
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
    path: 'pages/recursoAyuda',
    component: RecursoAyudaComponent,
    children: [
      { path: 'new', component: RecursoAyudaEditComponent },
      { path: 'edit/:id', component: RecursoAyudaEditComponent },
    ],
  },
  {
    path: 'pages/brigada',
    component: BrigadaComponent,
    children: [
      { path: 'new', component: BrigadaEditComponent },
      { path: 'edit/:id', component: BrigadaEditComponent },
    ],
  },
  {
    path: 'pages/voluntario',
    component: VoluntarioComponent,
    children: [
      { path: 'new', component: VoluntarioEditComponent },
      { path: 'edit/:id', component: VoluntarioEditComponent },
    ],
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
    path: '',
    redirectTo: 'pages/inicio',
    pathMatch: 'full',
  },
];
