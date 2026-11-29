import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { LecturaMonitoreo } from '../../model/lecturaMonitoreo';
import { ReporteIncidente } from '../../model/reporteIncidente';
import { Voluntario } from '../../model/voluntario';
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
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../model/usuario';

export interface BarItem {
  label: string;
  count: number;
  percent: number;
  color: string;
}

@Component({
  imports: [MatIconModule, MatButtonModule, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.component.css',
  templateUrl: './inicio.component.html',
})
export class InicioComponent {
  protected readonly auth = inject(AuthService);
  protected readonly $counts = signal<Record<string, number>>({});

  protected readonly $alertas = signal<Alerta[]>([]);
  protected readonly $reportes = signal<ReporteIncidente[]>([]);
  protected readonly $lecturas = signal<LecturaMonitoreo[]>([]);
  protected readonly $voluntarios = signal<Voluntario[]>([]);

  protected readonly $alertasVigentes = computed(() =>
    this.$alertas().filter(a => a.enabled).length
  );

  protected readonly $reportesPendientes = computed(() =>
    this.$reportes().filter(r => (r.estado ?? '').toUpperCase() === 'PENDIENTE').length
  );

  // Pendiente real: lecturas que superaron el umbral y todavía no tienen alerta emitida con ellas
  protected readonly $lecturasCriticas = computed(() => {
    const conAlerta = new Set(this.$alertas().map(a => a.lecturaOrigen?.idEstacion).filter(id => id != null));
    return this.$lecturas().filter(l => l.exedeUmbral && !conAlerta.has(l.idEstacion)).length;
  });

  protected readonly $reportesSinBrigada = computed(() =>
    this.$reportes().filter(r => r.estado === 'EN_ATENCION' && !r.brigada).length
  );

  protected readonly $postulacionesPorRevisar = computed(() =>
    this.$voluntarios().filter(v => (v.estadoPostulacion ?? 'POSTULADO') === 'POSTULADO').length
  );

  protected readonly $operadores = signal(0);

  // Lista de verificación del administrador, en el orden en que se necesitan los datos
  protected readonly $configuracion = computed(() => {
    const c = this.$counts();
    return [
      { titulo: 'Operadores', ruta: '/pages/usuario', cantidad: this.$operadores(), descripcion: 'Personal del centro de operaciones que atiende la emergencia.' },
      { titulo: 'Zonas de riesgo', ruta: '/pages/zonaRiesgo', cantidad: c['zonaRiesgo'] ?? 0, descripcion: 'Sectores donde se reporta y se alerta.' },
      { titulo: 'Tipos de riesgo', ruta: '/pages/tipoRiesgo', cantidad: c['tipoRiesgo'] ?? 0, descripcion: 'Amenazas que se pueden alertar: inundación, huaico.' },
      { titulo: 'Estaciones de monitoreo', ruta: '/pages/estacionMonitoreo', cantidad: c['estacionMonitoreo'] ?? 0, descripcion: 'Donde se registran las lecturas de cada zona.' },
      { titulo: 'Brigadas', ruta: '/pages/brigada', cantidad: c['brigada'] ?? 0, descripcion: 'Equipos que el operador envía a verificar los reportes.' },
      { titulo: 'Puntos de ayuda', ruta: '/pages/puntoAyuda', cantidad: c['puntoAyuda'] ?? 0, descripcion: 'Albergues a los que se deriva a los afectados.' },
    ];
  });

  protected readonly $chartReportes = computed<BarItem[]>(() => {
    const list = this.$reportes();
    const estados = [
      { key: 'PENDIENTE', label: 'Pendiente', color: '#ef6c00' },
      { key: 'EN_ATENCION', label: 'En atención', color: '#0e7490' },
      { key: 'ATENDIDO', label: 'Atendido', color: '#2e7d32' },
      { key: 'DESCARTADO', label: 'Descartado', color: '#757575' },
    ];
    const counts = estados.map(e => ({
      ...e,
      count: list.filter(r => (r.estado ?? '').toUpperCase() === e.key).length,
    }));
    const max = Math.max(1, ...counts.map(c => c.count));
    return counts.map(c => ({
      label: c.label,
      count: c.count,
      percent: Math.round((c.count / max) * 100),
      color: c.color,
    }));
  });

  protected readonly $chartAlertas = computed<BarItem[]>(() => {
    const list = this.$alertas().filter(a => a.enabled);
    const niveles = [
      { key: 'VERDE', label: 'Verde', color: '#2e7d32' },
      { key: 'AMARILLO', label: 'Amarillo', color: '#f9a825' },
      { key: 'NARANJA', label: 'Naranja', color: '#ef6c00' },
      { key: 'ROJO', label: 'Rojo', color: '#c62828' },
    ];
    const counts = niveles.map(n => ({
      ...n,
      count: list.filter(a => (a.nivel?.codigo ?? '').toUpperCase() === n.key).length,
    }));
    const max = Math.max(1, ...counts.map(c => c.count));
    return counts.map(c => ({
      label: c.label,
      count: c.count,
      percent: Math.round((c.count / max) * 100),
      color: c.color,
    }));
  });

  constructor() {
    inject(ZonaRiesgoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('zonaRiesgo', d));
    inject(TipoRiesgoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('tipoRiesgo', d));
    inject(EstacionMonitoreoService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('estacionMonitoreo', d));
    inject(LecturaMonitoreoService).findAll().pipe(catchError(() => of(null))).subscribe(d => {
      this.set('lecturaMonitoreo', d);
      if (d) this.$lecturas.set(d);
    });
    inject(AlertaService).findAll().pipe(catchError(() => of(null))).subscribe(d => {
      this.set('alerta', d);
      if (d) this.$alertas.set(d);
    });
    inject(ReporteIncidenteService).findAll().pipe(catchError(() => of(null))).subscribe(d => {
      this.set('reporteIncidente', d);
      if (d) this.$reportes.set(d);
    });
    inject(PuntoAyudaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('puntoAyuda', d));
    inject(RecursoAyudaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('recursoAyuda', d));
    inject(BrigadaService).findAll().pipe(catchError(() => of(null))).subscribe(d => this.set('brigada', d));
    // Voluntarios y usuarios solo los puede leer el administrador; al operador no se le piden
    if (this.auth.esAdmin()) {
      inject(VoluntarioService).findAll().pipe(catchError(() => of(null))).subscribe(d => {
        if (d) this.$voluntarios.set(d);
      });
      inject(UsuarioService).findAll().pipe(catchError(() => of([] as Usuario[]))).subscribe(d => {
        this.$operadores.set(d.filter(u => u.rol?.codigo === 'OPERADOR_DEFENSA_CIVIL' && u.enabled).length);
      });
    }
  }

  private set(key: string, data: unknown[] | null) {
    if (data) this.$counts.update(c => ({ ...c, [key]: data.length }));
  }

  protected exportarCSV() {
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows: string[] = [
      ['RESUMEN DE INDICADORES CLAVE', 'VALOR'].map(esc).join(','),
      ['Alertas vigentes', this.$alertasVigentes()].map(esc).join(','),
      ['Reportes pendientes', this.$reportesPendientes()].map(esc).join(','),
      ['Lecturas críticas sin alerta', this.$lecturasCriticas()].map(esc).join(','),
      ['Reportes en atención sin brigada', this.$reportesSinBrigada()].map(esc).join(','),
      '',
      ['ID', 'Fecha', 'Estado', 'Zona', 'Ciudadano', 'Documento', 'Teléfono', 'Descripción'].map(esc).join(','),
      ...this.$reportes().map(r => [
        r.id,
        r.fecha,
        r.estado,
        r.zona?.nombre ?? '',
        `${r.nombreCiudadano ?? ''} ${r.apellidoCiudadano ?? ''}`.trim(),
        r.documentoCiudadano ?? '',
        r.telefonoCiudadano ?? '',
        r.descripcion ?? '',
      ].map(esc).join(',')),
    ];

    const bom = '\uFEFF';
    const blob = new Blob([bom + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-emergencias-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  protected exportarPDF() {
    window.print();
  }
}
