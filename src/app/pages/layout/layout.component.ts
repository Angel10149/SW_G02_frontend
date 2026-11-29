import { Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, filter, of } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { LecturaMonitoreo } from '../../model/lecturaMonitoreo';
import { ReporteIncidente } from '../../model/reporteIncidente';
import { Voluntario } from '../../model/voluntario';
import { AlertaService } from '../../services/alerta.service';
import { AuthService } from '../../services/auth.service';
import { LecturaMonitoreoService } from '../../services/lecturaMonitoreo.service';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';
import { VoluntarioService } from '../../services/voluntario.service';

@Component({
  imports: [
    MatBadgeModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLinkActive,
    RouterLink,
    RouterOutlet
  ],
  selector: 'app-layout',
  styleUrl: './layout.component.css',
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  protected readonly auth = inject(AuthService);
  private readonly svcAlerta = inject(AlertaService);
  private readonly svcReporte = inject(ReporteIncidenteService);
  private readonly svcLectura = inject(LecturaMonitoreoService);
  private readonly svcVoluntario = inject(VoluntarioService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly $alertasVigentes = signal<Alerta[]>([]);
  protected readonly $reportesPendientes = signal<ReporteIncidente[]>([]);
  // Lecturas que superaron el umbral y todavía no tienen una alerta emitida con ellas
  protected readonly $lecturasCriticas = signal<LecturaMonitoreo[]>([]);
  // Solo para el administrador: postulaciones de voluntarios sin revisar
  protected readonly $postulaciones = signal<Voluntario[]>([]);
  protected readonly $totalNotificaciones = computed(() =>
    this.$alertasVigentes().length + this.$reportesPendientes().length
    + this.$lecturasCriticas().length + this.$postulaciones().length
  );

  protected readonly $darkMode = signal<boolean>(false);
  protected readonly $isInicio = signal<boolean>(true);

  constructor() {
    const savedTheme = localStorage.getItem('emergencia-theme') === 'dark';
    this.$darkMode.set(savedTheme);
    document.body.classList.toggle('dark-theme', savedTheme);

    this.actualizarRuta(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.actualizarRuta(e.urlAfterRedirects));

    this.cargarNotificaciones();
  }

  private actualizarRuta(url: string) {
    this.$isInicio.set(url === '/pages/inicio' || url === '/pages' || url === '/pages/');
  }

  protected goBack() {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/pages/inicio']);
    }
  }

  protected cargarNotificaciones() {
    this.svcAlerta.findAll().pipe(catchError(() => of([] as Alerta[]))).subscribe(alertas => {
      this.$alertasVigentes.set(alertas.filter(a => a.enabled));
      const conAlerta = new Set(alertas.map(a => a.lecturaOrigen?.idEstacion).filter(id => id != null));
      this.svcLectura.findAll().pipe(catchError(() => of([] as LecturaMonitoreo[]))).subscribe(lecturas => {
        this.$lecturasCriticas.set(lecturas.filter(l => l.exedeUmbral && !conAlerta.has(l.idEstacion)));
      });
    });
    if (this.auth.esAdmin()) {
      this.svcVoluntario.findAll().pipe(catchError(() => of([] as Voluntario[]))).subscribe(list => {
        this.$postulaciones.set(list.filter(v => (v.estadoPostulacion ?? 'POSTULADO') === 'POSTULADO'));
      });
    }
    this.svcReporte.findAll().pipe(catchError(() => of([] as ReporteIncidente[]))).subscribe(list => {
      this.$reportesPendientes.set(list.filter(r => (r.estado ?? '').toUpperCase() === 'PENDIENTE'));
    });
  }

  protected toggleTheme() {
    const next = !this.$darkMode();
    this.$darkMode.set(next);
    document.body.classList.toggle('dark-theme', next);
    localStorage.setItem('emergencia-theme', next ? 'dark' : 'light');
  }

  logout() {
    this.auth.logout();
  }
}
