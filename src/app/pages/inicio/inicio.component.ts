import { Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ZonaRiesgoService } from '../../services/zonaRiesgo.service';
import { TipoRiesgoService } from '../../services/tipoRiesgo.service';
import { EstacionMonitoreoService } from '../../services/estacionMonitoreo.service';
import { LecturaMonitoreoService } from '../../services/lecturaMonitoreo.service';
import { AlertaService } from '../../services/alerta.service';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';
import { PuntoAyudaService } from '../../services/puntoAyuda.service';
import { RecursoAyudaService } from '../../services/recursoAyuda.service';
import { BrigadaService } from '../../services/brigada.service';
import { VoluntarioService } from '../../services/voluntario.service';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  imports: [MatIconModule, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.component.css',
  templateUrl: './inicio.component.html',
})
export class InicioComponent {
  protected readonly groups = ['Monitoreo', 'Respuesta', 'Personas'];
  protected readonly $counts = signal<Record<string, number>>({});

  constructor() {
    inject(ZonaRiesgoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('zona-riesgo', d));
    inject(TipoRiesgoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('tipo-riesgo', d));
    inject(EstacionMonitoreoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('estacion-monitoreo', d));
    inject(LecturaMonitoreoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('lectura-monitoreo', d));
    inject(AlertaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('alerta', d));
    inject(ReporteIncidenteService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('reporte-incidente', d));
    inject(PuntoAyudaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('punto-ayuda', d));
    inject(RecursoAyudaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('recurso-ayuda', d));
    inject(BrigadaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('brigada', d));
    inject(VoluntarioService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('voluntario', d));
    inject(UsuarioService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('usuario', d));
  }

  private set(key: string, data: unknown[] | null) {
    if (data) this.$counts.update(c => ({ ...c, [key]: data.length }));
  }
}
