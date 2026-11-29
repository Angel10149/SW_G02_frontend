import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { catchError, of } from 'rxjs';
import { Brigada } from '../../../model/brigada';
import { Voluntario } from '../../../model/voluntario';
import { BrigadaService } from '../../../services/brigada.service';
import { VoluntarioService } from '../../../services/voluntario.service';
import { mensajeError } from '../../../util/validadores';
import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';

export interface DatosEvaluacion {
  voluntario: Voluntario;
  accion: 'APROBAR' | 'RECHAZAR';
}

// Diálogo con el que el operador decide sobre una postulación.
// Aprobar exige brigada; rechazar exige motivo (así queda constancia de por qué).
@Component({
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    AvisoRequisitoComponent,
  ],
  selector: 'app-evaluar-postulacion',
  templateUrl: './evaluar-postulacion.component.html',
})
export class EvaluarPostulacionComponent {
  protected readonly data = inject<DatosEvaluacion>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<EvaluarPostulacionComponent>);
  private readonly svcVoluntario = inject(VoluntarioService);
  private readonly svcBrigada = inject(BrigadaService);

  protected readonly esAprobar = this.data.accion === 'APROBAR';

  protected readonly $brigadas = toSignal(
    this.svcBrigada.findAll().pipe(catchError(() => of([] as Brigada[]))),
    { initialValue: [] as Brigada[] });

  protected readonly brigada = new FormControl<number | null>(null, this.esAprobar ? [Validators.required] : []);
  protected readonly observacion = new FormControl<string>('', this.esAprobar
    ? [Validators.maxLength(200)]
    : [Validators.required, Validators.maxLength(200), Validators.pattern(/\S/)]);

  protected readonly $guardando = signal(false);
  protected readonly $error = signal('');

  protected confirmar() {
    this.brigada.markAsTouched();
    this.observacion.markAsTouched();
    if (this.brigada.invalid || this.observacion.invalid || this.$guardando()) return;
    this.$guardando.set(true);
    const id = this.data.voluntario.id as number;
    const obs = (this.observacion.value ?? '').trim();
    const op$ = this.esAprobar
      ? this.svcVoluntario.aprobar(id, this.brigada.value as number, obs)
      : this.svcVoluntario.rechazar(id, obs);
    op$.subscribe({
      next: v => this.ref.close(v),
      error: err => {
        this.$guardando.set(false);
        this.$error.set(mensajeError(err, 'No se pudo registrar la decisión'));
      },
    });
  }
}
