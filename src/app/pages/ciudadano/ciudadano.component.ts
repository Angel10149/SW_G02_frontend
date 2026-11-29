import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { SeguimientoReporte, etiquetaEstadoReporte } from '../../model/historialReporte';
import { PuntoAyuda } from '../../model/puntoAyuda';
import { ZonaRiesgo } from '../../model/zonaRiesgo';
import { AlertaService } from '../../services/alerta.service';
import { AuthService } from '../../services/auth.service';
import { PuntoAyudaService } from '../../services/puntoAyuda.service';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';
import { ZonaRiesgoService } from '../../services/zonaRiesgo.service';
import { PATRON_CON_LETRA, PATRON_DOCUMENTO, PATRON_NOMBRE, PATRON_TELEFONO, mensajeError, noBlank } from '../../util/validadores';

@Component({
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  selector: 'app-ciudadano',
  styleUrl: './ciudadano.component.css',
  templateUrl: './ciudadano.component.html',
})
export class CiudadanoComponent {
  private readonly svcAlerta = inject(AlertaService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);
  private readonly svcReporte = inject(ReporteIncidenteService);
  private readonly svcPuntoAyuda = inject(PuntoAyudaService);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly auth = inject(AuthService);

  private readonly $todas = toSignal(
    this.svcAlerta.findVigentes().pipe(catchError(() => of([] as Alerta[]))),
    { initialValue: [] as Alerta[] });

  // Solo las alertas vigentes, de la más reciente a la más antigua
  protected readonly $alertas = computed(() =>
    this.$todas()
      .filter(a => a.enabled)
      .sort((a, b) => (b.fechaEmision ?? '').localeCompare(a.fechaEmision ?? '')));

  protected readonly $puntosAyuda = toSignal(
    this.svcPuntoAyuda.findAll().pipe(catchError(() => of([] as PuntoAyuda[]))),
    { initialValue: [] as PuntoAyuda[] });

  protected readonly $opt_zona = toSignal(
    this.svcZonaRiesgo.findAll().pipe(catchError(() => of([] as ZonaRiesgo[]))),
    { initialValue: [] as ZonaRiesgo[] });

  protected form = new FormGroup({
    zona: new FormControl<any>(null, [ Validators.required ]),
    nombreCiudadano: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    apellidoCiudadano: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    documentoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern(PATRON_DOCUMENTO) ]),
    telefonoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO) ]),
    descripcion: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(5), Validators.maxLength(500), Validators.pattern(PATRON_CON_LETRA) ]),
  });

  protected readonly cmp_zona = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

  protected err(name: string, code: string): boolean {
    const c = (this.form.controls as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  // Clase de color según el nivel de la alerta (Verde, Amarillo, Naranja, Rojo)
  protected nivelClass(a: Alerta): string {
    return 'nv-' + (a.nivel?.codigo ?? '').toLowerCase();
  }

  // Evita el doble envío: mientras se envía no se acepta otro clic
  protected readonly $enviando = signal(false);

  // Número del último reporte enviado: el ciudadano lo usa para hacer seguimiento
  protected readonly $ultimoReporte = signal<number | null>(null);

  // Seguimiento del reporte por número
  protected readonly numeroReporte = new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]);
  protected readonly $seguimiento = signal<SeguimientoReporte | null>(null);
  protected readonly $errorSeguimiento = signal('');
  protected readonly $consultando = signal(false);
  protected readonly etiquetaEstado = etiquetaEstadoReporte;

  consultar(id?: number) {
    if (id) this.numeroReporte.setValue(id);
    this.numeroReporte.markAsTouched();
    if (this.numeroReporte.invalid || this.$consultando()) return;
    this.$consultando.set(true);
    this.$errorSeguimiento.set('');
    this.svcReporte.seguimiento(Number(this.numeroReporte.value)).subscribe({
      next: s => {
        this.$consultando.set(false);
        this.$seguimiento.set(s);
      },
      error: err => {
        this.$consultando.set(false);
        this.$seguimiento.set(null);
        this.$errorSeguimiento.set(err?.status === 404
          ? 'No existe un reporte con ese número'
          : mensajeError(err, 'No se pudo consultar el reporte. Intente de nuevo'));
      },
    });
  }

  enviar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.$enviando()) return;
    this.$enviando.set(true);

    const body: any = {
      ...this.form.getRawValue(),
      id: null,
      fecha: this.ahora(),
      estado: 'PENDIENTE',
    };

    this.svcReporte.save(body).subscribe({
      next: (res: any) => {
        this.$enviando.set(false);
        this.form.reset();
        this.$ultimoReporte.set(res?.id ?? null);
        this.snackBar.open('Reporte enviado. Gracias por avisar', 'OK',
          { duration: 3500, horizontalPosition: 'right', verticalPosition: 'top' });
      },
      error: (err) => {
        this.$enviando.set(false);
        this.snackBar.open(mensajeError(err, 'No se pudo enviar el reporte. Intente de nuevo'), 'OK',
          { duration: 3500, horizontalPosition: 'right', verticalPosition: 'top' });
      },
    });
  }

  // Fecha y hora actual en hora local, formato yyyy-MM-ddTHH:mm:ss
  private ahora(): string {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().substring(0, 19);
  }
}