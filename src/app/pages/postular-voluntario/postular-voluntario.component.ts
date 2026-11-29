import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { VoluntarioService } from '../../services/voluntario.service';
import { PATRON_CON_LETRA, PATRON_NOMBRE, PATRON_TELEFONO, noBlank } from '../../util/validadores';
import { SeguimientoPostulacion } from '../../model/voluntario';

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  selector: 'app-postular-voluntario',
  styleUrl: './postular-voluntario.component.css',
  templateUrl: './postular-voluntario.component.html',
})
export class PostularVoluntarioComponent {
  private readonly svcVoluntario = inject(VoluntarioService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly especialidades = [
    'Salud/Medicina',
    'Enfermería',
    'Primeros auxilios',
    'Rescate',
    'Logística',
    'Telecomunicaciones',
    'Psicología',
    'Transporte',
    'Apoyo general',
    'Otra (especificar)',
  ];

  protected readonly $enviando = signal(false);
  protected readonly $registrado = signal(false);
  protected readonly $error = signal('');

  // Número que recibe el ciudadano al postularse; con él consulta si lo aprobaron
  protected readonly $numero = signal<number | null>(null);
  protected readonly numeroConsulta = new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]);
  protected readonly $seguimiento = signal<SeguimientoPostulacion | null>(null);
  protected readonly $errorConsulta = signal('');
  protected readonly $consultando = signal(false);

  protected consultar(id?: number) {
    if (id) this.numeroConsulta.setValue(id);
    this.numeroConsulta.markAsTouched();
    if (this.numeroConsulta.invalid || this.$consultando()) return;
    this.$consultando.set(true);
    this.$errorConsulta.set('');
    this.svcVoluntario.seguimiento(Number(this.numeroConsulta.value)).subscribe({
      next: s => {
        this.$consultando.set(false);
        this.$seguimiento.set(s);
      },
      error: e => {
        this.$consultando.set(false);
        this.$seguimiento.set(null);
        this.$errorConsulta.set(e?.status === 404
          ? 'No existe una postulación con ese número'
          : 'No se pudo consultar. Intente nuevamente.');
      },
    });
  }

  protected form = new FormGroup({
    nombre: new FormControl<string>('', [Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE)]),
    apellido: new FormControl<string>('', [Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE)]),
    documento: new FormControl<string>('', [Validators.pattern('^([0-9]{8}|[A-Za-z0-9]{9,12})$')]),
    telefono: new FormControl<string>('', [Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO)]),
    especialidadSelect: new FormControl<string>('', [Validators.required]),
    especialidadOtra: new FormControl<string>('', [Validators.maxLength(80)]),
    ubicacion: new FormControl<string>('', [Validators.required, noBlank, Validators.maxLength(120), Validators.pattern(PATRON_CON_LETRA)]),
    mayorEdad: new FormControl<boolean>(false, [Validators.requiredTrue]),
  });

  protected get esOtraEspecialidad(): boolean {
    return this.form.controls.especialidadSelect.value === 'Otra (especificar)';
  }

  protected err(name: string, code: string): boolean {
    const c = (this.form.controls as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  protected onEspecialidadChange() {
    const ctrl = this.form.controls.especialidadOtra;
    if (this.esOtraEspecialidad) {
      ctrl.setValidators([Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(80), Validators.pattern(PATRON_CON_LETRA)]);
    } else {
      ctrl.setValidators([Validators.maxLength(80)]);
      ctrl.setValue('');
    }
    ctrl.updateValueAndValidity();
  }

  protected enviar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const especialidadFinal = this.esOtraEspecialidad
      ? (raw.especialidadOtra ?? '').trim()
      : (raw.especialidadSelect ?? '').trim();

    if (!especialidadFinal) {
      this.form.controls.especialidadOtra.markAsTouched();
      return;
    }

    this.$error.set('');
    this.$enviando.set(true);

    const body: any = {
      id: null,
      nombre: (raw.nombre ?? '').trim(),
      apellido: (raw.apellido ?? '').trim(),
      documento: (raw.documento ?? '').trim() || null,
      telefono: (raw.telefono ?? '').trim(),
      especialidad: especialidadFinal,
      ubicacion: (raw.ubicacion ?? '').trim(),
      mayorEdad: !!raw.mayorEdad,
      brigada: null,
    };

    this.svcVoluntario.postular(body).subscribe({
      next: (v) => {
        this.$enviando.set(false);
        this.$numero.set(v?.id ?? null);
        this.$registrado.set(true);
        this.form.reset({ mayorEdad: false });
        this.snackBar.open('¡Registro enviado con éxito! Gracias por sumarte como voluntario', 'OK', {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
      error: (e) => {
        this.$enviando.set(false);
        const backendMsg = e?.error?.message ?? e?.error?.detail;
        const msg = backendMsg
          ? backendMsg
          : (e?.status === 409
            ? 'Ya existe un voluntario registrado con ese documento.'
            : 'No se pudo completar el registro. Intente nuevamente.');
        this.$error.set(msg);
      },
    });
  }

  protected nuevoRegistro() {
    this.$registrado.set(false);
    this.$error.set('');
  }
}
