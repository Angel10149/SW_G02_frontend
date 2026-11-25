import { Component, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { ReporteIncidente } from '../../model/reporteIncidente';
import { AlertaService } from '../../services/alerta.service';
import { AuthService } from '../../services/auth.service';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';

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

  protected readonly $alertasVigentes = signal<Alerta[]>([]);
  protected readonly $reportesPendientes = signal<ReporteIncidente[]>([]);
  protected readonly $totalNotificaciones = computed(() =>
    this.$alertasVigentes().length + this.$reportesPendientes().length
  );

  protected readonly $darkMode = signal<boolean>(false);

  constructor() {
    const savedTheme = localStorage.getItem('emergencia-theme') === 'dark';
    this.$darkMode.set(savedTheme);
    document.body.classList.toggle('dark-theme', savedTheme);

    this.cargarNotificaciones();
  }

  protected cargarNotificaciones() {
    this.svcAlerta.findAll().pipe(catchError(() => of([] as Alerta[]))).subscribe(list => {
      this.$alertasVigentes.set(list.filter(a => a.enabled));
    });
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
