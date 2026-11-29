import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { catchError, of } from 'rxjs';
import { Brigada } from '../../../model/brigada';
import { PuntoAyuda } from '../../../model/puntoAyuda';
import { BrigadaService } from '../../../services/brigada.service';
import { PuntoAyudaService } from '../../../services/puntoAyuda.service';
import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Alerta } from '../../../model/alerta';
import { HistorialReporte, etiquetaEstadoReporte } from '../../../model/historialReporte';
import { ReporteIncidente } from '../../../model/reporteIncidente';
import { AlertaService } from '../../../services/alerta.service';
import { ReporteIncidenteService } from '../../../services/reporteIncidente.service';
import { mensajeError } from '../../../util/validadores';

// Detalle del reporte como proceso: en qué paso está, qué puede hacer el operador
// y el recorrido completo (quién, cuándo y qué hizo), más las alertas que originó.
@Component({
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
    AvisoRequisitoComponent,
  ],
  selector: 'app-reporte-incidente-detalle',
  styleUrl: './reporteIncidente-detalle.component.css',
  templateUrl: './reporteIncidente-detalle.component.html',
})
export class ReporteIncidenteDetalleComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ReporteIncidenteService);
  private readonly svcAlerta = inject(AlertaService);

  // Brigadas para despachar (las de la zona del reporte primero) y albergues para el cierre
  private readonly $brigadas = toSignal(inject(BrigadaService).findAll().pipe(catchError(() => of([] as Brigada[]))), { initialValue: [] as Brigada[] });
  protected readonly $puntos = toSignal(inject(PuntoAyudaService).findAll().pipe(catchError(() => of([] as PuntoAyuda[]))), { initialValue: [] as PuntoAyuda[] });
  protected readonly $brigadasOrdenadas = computed(() => {
    const zona = this.$reporte()?.zona?.idZona;
    return [...this.$brigadas()].sort((a, b) => Number(b.zona?.idZona === zona) - Number(a.zona?.idZona === zona));
  });
  protected readonly brigadaSel = new FormControl<number | null>(null);
  protected readonly puntoSel = new FormControl<number | null>(null);

  private readonly $params = toSignal(this.route.params, { initialValue: {} as any });
  protected readonly $id = computed(() => Number(this.$params()['id']));

  protected readonly $reporte = signal<ReporteIncidente | null>(null);
  protected readonly $historial = signal<HistorialReporte[]>([]);
  protected readonly $alertas = signal<Alerta[]>([]);
  protected readonly $error = signal('');
  protected readonly $guardando = signal(false);

  protected readonly observacion = new FormControl<string>('', [Validators.maxLength(300)]);
  protected readonly etiqueta = etiquetaEstadoReporte;

  // Pasos del proceso que se dibujan arriba. Un reporte descartado termina en el segundo paso.
  protected readonly $pasos = computed(() => {
    const estado = this.$reporte()?.estado ?? 'PENDIENTE';
    const orden = ['PENDIENTE', 'EN_ATENCION', 'ATENDIDO'];
    const final = estado === 'DESCARTADO'
      ? { clave: 'DESCARTADO', titulo: 'Descartado', quien: 'Operador' }
      : { clave: 'ATENDIDO', titulo: 'Atendido', quien: 'Operador' };
    const pasos = [
      { clave: 'PENDIENTE', titulo: 'Recibido', quien: 'Ciudadano' },
      { clave: 'EN_ATENCION', titulo: 'En atención', quien: 'Operador' },
      final,
    ];
    const actual = estado === 'DESCARTADO' ? 2 : orden.indexOf(estado);
    // Atendido es el final del proceso: todos los pasos quedan completos
    const cerrado = estado === 'ATENDIDO';
    return pasos.map((p, i) => ({ ...p, hecho: i < actual || (cerrado && i === actual), actual: i === actual && !cerrado }));
  });

  // Acciones que tienen sentido según el estado actual del reporte
  protected readonly $acciones = computed(() => {
    switch (this.$reporte()?.estado) {
      case 'PENDIENTE':
        return [
          { estado: 'EN_ATENCION', texto: 'Iniciar atención', icono: 'play_arrow', clase: '' },
          { estado: 'DESCARTADO', texto: 'Descartar', icono: 'block', clase: 'cancel-button' },
        ];
      case 'EN_ATENCION':
        return [
          { estado: 'ATENDIDO', texto: 'Marcar como atendido', icono: 'task_alt', clase: '' },
          { estado: 'DESCARTADO', texto: 'Descartar', icono: 'block', clase: 'cancel-button' },
        ];
      default:
        return [{ estado: 'EN_ATENCION', texto: 'Reabrir', icono: 'replay', clase: '' }];
    }
  });

  // Se puede emitir una alerta mientras el reporte siga abierto
  protected readonly $puedeEmitirAlerta = computed(() =>
    ['PENDIENTE', 'EN_ATENCION'].includes(this.$reporte()?.estado ?? ''));

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id) this.cargar(id);
    });
  }

  private cargar(id: number) {
    this.$error.set('');
    this.service.findById(id).subscribe({
      next: r => this.$reporte.set(r),
      error: err => this.$error.set(mensajeError(err, 'No se pudo cargar el reporte')),
    });
    this.service.historial(id).subscribe({ next: h => this.$historial.set(h), error: () => this.$historial.set([]) });
    this.svcAlerta.findByReporte(id).subscribe({ next: a => this.$alertas.set(a), error: () => this.$alertas.set([]) });
  }

  // Envía una brigada a verificar el incidente; si el reporte estaba pendiente pasa a En atención
  protected despachar() {
    const id = this.$id();
    const idBrigada = this.brigadaSel.value;
    if (!idBrigada) {
      this.$error.set('Seleccione la brigada que se envía');
      return;
    }
    if (this.$guardando()) return;
    this.$guardando.set(true);
    this.$error.set('');
    this.service.despacharBrigada(id, idBrigada).subscribe({
      next: r => {
        this.$guardando.set(false);
        this.brigadaSel.reset(null);
        this.cargar(id);
        this.service.findAll().subscribe(data => this.service.setListChange(data));
        this.service.setMessageChange(`Reporte ${id}: ${r.brigada?.nombre} enviada`);
      },
      error: err => {
        this.$guardando.set(false);
        this.$error.set(mensajeError(err, 'No se pudo despachar la brigada'));
      },
    });
  }

  protected cambiarEstado(estado: string) {
    const id = this.$id();
    const obs = (this.observacion.value ?? '').trim();
    if (this.$guardando() || this.observacion.invalid) return;
    if (estado === 'DESCARTADO' && !obs) {
      this.$error.set('Escriba el motivo por el que se descarta el reporte');
      return;
    }
    this.$guardando.set(true);
    this.$error.set('');
    // El albergue solo se envía al cerrar el reporte como Atendido
    const punto = estado === 'ATENDIDO' ? this.puntoSel.value : null;
    this.service.cambiarEstado(id, estado, obs, punto).subscribe({
      next: () => {
        this.$guardando.set(false);
        this.observacion.reset('');
        this.puntoSel.reset(null);
        this.cargar(id);
        // La tabla de reportes de atrás también se actualiza
        this.service.findAll().subscribe(data => this.service.setListChange(data));
        this.service.setMessageChange(`Reporte ${id}: ${this.etiqueta(estado)}`);
      },
      error: err => {
        this.$guardando.set(false);
        this.$error.set(mensajeError(err, 'No se pudo cambiar el estado'));
      },
    });
  }
}
