import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { PuntoAyuda } from '../../model/puntoAyuda';
import { ZonaRiesgo } from '../../model/zonaRiesgo';
import { AlertaService } from '../../services/alerta.service';
import { AuthService } from '../../services/auth.service';
import { PuntoAyudaService } from '../../services/puntoAyuda.service';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';
import { VoluntarioService } from '../../services/voluntario.service';
import { ZonaRiesgoService } from '../../services/zonaRiesgo.service';

@Component({
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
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
  private readonly svcVoluntario = inject(VoluntarioService);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly auth = inject(AuthService);

  private readonly $todas = toSignal(
    this.svcAlerta.findAll().pipe(catchError(() => of([] as Alerta[]))),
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

  protected readonly especialidades = [
    'Salud/Medicina',
    'Primeros auxilios',
    'Rescate',
    'Logística',
    'Apoyo general',
  ];

  protected form = new FormGroup({
    zona: new FormControl<any>(null, [ Validators.required ]),
    nombreCiudadano: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    apellidoCiudadano: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    documentoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern('^[0-9A-Za-z]+$') ]),
    telefonoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern('^[0-9+ ]+$') ]),
    descripcion: new FormControl<string>('', [ Validators.required, Validators.minLength(5), Validators.maxLength(500) ]),
  });

  protected formVoluntario = new FormGroup({
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    apellido: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    documento: new FormControl<string>('', [ Validators.required, Validators.pattern('^([0-9]{8}|[A-Za-z0-9]{9,12})$') ]),
    telefono: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern('^[0-9+()\\-\\s]*$') ]),
    especialidad: new FormControl<string>('', [ Validators.required, Validators.maxLength(80) ]),
    ubicacion: new FormControl<string>('', [ Validators.required, Validators.maxLength(120) ]),
    mayorEdad: new FormControl<boolean>(false, [ Validators.requiredTrue ]),
  });

  protected readonly cmp_zona = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

  protected err(name: string, code: string): boolean {
    const c = (this.form.controls as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  protected errVol(name: string, code: string): boolean {
    const c = (this.formVoluntario.controls as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  // Clase de color según el nivel de la alerta (Verde, Amarillo, Naranja, Rojo)
  protected nivelClass(a: Alerta): string {
    return 'nv-' + (a.nivel?.codigo ?? '').toLowerCase();
  }

  enviar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const body: any = {
      ...this.form.getRawValue(),
      id: null,
      fecha: this.ahora(),
      estado: 'PENDIENTE',
    };

    this.svcReporte.save(body).subscribe({
      next: () => {
        this.form.reset();
        this.snackBar.open('Reporte enviado. Gracias por avisar', 'OK',
          { duration: 3500, horizontalPosition: 'right', verticalPosition: 'top' });
      },
      error: () => this.snackBar.open('No se pudo enviar el reporte. Intente de nuevo', 'OK',
        { duration: 3500, horizontalPosition: 'right', verticalPosition: 'top' }),
    });
  }

  postular() {
    if (this.formVoluntario.invalid) {
      this.formVoluntario.markAllAsTouched();
      return;
    }

    const body: any = {
      ...this.formVoluntario.getRawValue(),
      id: null,
      brigada: null,
    };

    this.svcVoluntario.postular(body).subscribe({
      next: () => {
        this.formVoluntario.reset({ mayorEdad: false });
        this.snackBar.open('Postulación registrada. Defensa Civil se comunicará contigo', 'OK',
          { duration: 4000, horizontalPosition: 'right', verticalPosition: 'top' });
      },
      error: (e) => {
        const msg = e?.status === 409
          ? 'Ya existe un voluntario registrado con ese documento'
          : 'No se pudo registrar la postulación. Intente de nuevo';
        this.snackBar.open(msg, 'OK',
          { duration: 4000, horizontalPosition: 'right', verticalPosition: 'top' });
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