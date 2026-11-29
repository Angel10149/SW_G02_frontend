import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { ROLES_PANEL } from './model/auth';
import { AlertaComponent } from './pages/alerta/alerta.component';
import { AlertaEditComponent } from './pages/alerta/alertaEdit/alertaEdit.component';
import { AuditoriaComponent } from './pages/auditoria/auditoria.component';
import { BrigadaComponent } from './pages/brigada/brigada.component';
import { BrigadaEditComponent } from './pages/brigada/brigada-edit/brigada-edit.component';
import { CiudadanoComponent } from './pages/ciudadano/ciudadano.component';
import { ComoFuncionaComponent } from './pages/como-funciona/como-funciona.component';
import { EstacionMonitoreoComponent } from './pages/estacionMonitoreo/estacionMonitoreo.component';
import { EstacionMonitoreoEditComponent } from './pages/estacionMonitoreo/estacionMonitoreoEdit/estacionMonitoreoEdit.component';
import { InicioComponent } from './pages/inicio/inicio.component';
import { LayoutComponent } from './pages/layout/layout.component';
import { LecturaMonitoreoComponent } from './pages/lecturaMonitoreo/lecturaMonitoreo.component';
import { LecturaMonitoreoEditComponent } from './pages/lecturaMonitoreo/lecturaMonitoreoEdit/lecturaMonitoreoEdit.component';
import { LoginComponent } from './pages/login/login.component';
import { PostularVoluntarioComponent } from './pages/postular-voluntario/postular-voluntario.component';
import { PuntoAyudaComponent } from './pages/puntoAyuda/puntoAyuda.component';
import { PuntoAyudaEditComponent } from './pages/puntoAyuda/puntoAyudaEdit/puntoAyudaEdit.component';
import { RecursoAyudaComponent } from './pages/recursoAyuda/recursoAyuda.component';
import { RecursoAyudaEditComponent } from './pages/recursoAyuda/recursoAyudaEdit/recursoAyudaEdit.component';
import { ReporteIncidenteComponent } from './pages/reporteIncidente/reporteIncidente.component';
import { ReporteIncidenteEditComponent } from './pages/reporteIncidente/reporteIncidente-edit/reporteIncidente-edit.component';
import { ReporteIncidenteDetalleComponent } from './pages/reporteIncidente/reporteIncidente-detalle/reporteIncidente-detalle.component';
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
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'ciudadano',
    component: CiudadanoComponent,
  },
  {
    // Pública: explica los procesos; se abre desde el portal y desde el panel
    path: 'como-funciona',
    component: ComoFuncionaComponent,
  },
  {
    path: 'postular-voluntario',
    component: PostularVoluntarioComponent,
  },
  {
    path: 'pages',
    component: LayoutComponent,
    canActivate: [authGuard],
    data: { roles: ROLES_PANEL },
    children: [
      {
        path: 'inicio',
        component: InicioComponent,
      },
      {
        path: 'zonaRiesgo',
        component: ZonaRiesgoComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: ZonaRiesgoEditComponent },
          { path: 'edit/:id', component: ZonaRiesgoEditComponent },
        ],
      },
      {
        path: 'tipoRiesgo',
        component: TipoRiesgoComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: TipoRiesgoEditComponent },
          { path: 'edit/:id', component: TipoRiesgoEditComponent },
        ],
      },
      {
        path: 'estacionMonitoreo',
        component: EstacionMonitoreoComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: EstacionMonitoreoEditComponent },
          { path: 'edit/:id', component: EstacionMonitoreoEditComponent },
        ],
      },
      {
        path: 'lecturaMonitoreo',
        component: LecturaMonitoreoComponent,
        children: [
          { path: 'new', component: LecturaMonitoreoEditComponent },
          { path: 'edit/:id', component: LecturaMonitoreoEditComponent },
        ],
      },
      {
        path: 'alerta',
        component: AlertaComponent,
        children: [
          { path: 'new', component: AlertaEditComponent },
          { path: 'edit/:id', component: AlertaEditComponent },
        ],
      },
      {
        path: 'reporteIncidente',
        component: ReporteIncidenteComponent,
        children: [
          { path: 'new', component: ReporteIncidenteEditComponent },
          { path: 'edit/:id', component: ReporteIncidenteEditComponent },
          { path: 'detalle/:id', component: ReporteIncidenteDetalleComponent },
        ],
      },
      {
        path: 'puntoAyuda',
        component: PuntoAyudaComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: PuntoAyudaEditComponent },
          { path: 'edit/:id', component: PuntoAyudaEditComponent },
        ],
      },
      {
        path: 'recursoAyuda',
        component: RecursoAyudaComponent,
        children: [
          { path: 'new', component: RecursoAyudaEditComponent },
          { path: 'edit/:id', component: RecursoAyudaEditComponent },
        ],
      },
      {
        path: 'brigada',
        component: BrigadaComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: BrigadaEditComponent },
          { path: 'edit/:id', component: BrigadaEditComponent },
        ],
      },
      {
        path: 'voluntario',
        component: VoluntarioComponent,
        // Configuración o datos de voluntarios: solo el administrador
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: VoluntarioEditComponent },
          { path: 'edit/:id', component: VoluntarioEditComponent },
        ],
      },
      {
        path: 'usuario',
        component: UsuarioComponent,
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
        children: [
          { path: 'new', component: UsuarioEditComponent },
          { path: 'edit/:id', component: UsuarioEditComponent },
        ],
      },
      {
        path: 'auditoria',
        component: AuditoriaComponent,
        canActivate: [authGuard],
        data: { roles: ['ADMINISTRADOR'] },
      },
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
