import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';


@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    RouterLink
  ],
  selector: 'app-zona-riesgo-edit',
  styleUrl: './zonaRiesgoEdit.component.css',
  templateUrl: './zonaRiesgoEdit.component.html',
})
export class ZonaRiesgoEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ZonaRiesgoService);

  protected $form = signal(new FormGroup({
    idZona: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(3), Validators.maxLength(120) ]),
    distrito: new FormControl<string>('', [ Validators.required, Validators.minLength(3), Validators.maxLength(100) ]),
    nivelRiesgoId: new FormControl<number | null>(null, [ Validators.required, Validators.min(1) ]),
    poblacionEstimada: new FormControl<number | null>(null, [ Validators.min(0) ]),
    latitud: new FormControl<number | null>(null, [ Validators.min(-90), Validators.max(90) ]),
    longitud: new FormControl<number | null>(null, [ Validators.min(-180), Validators.max(180) ]),
  }));

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id'] ? Number(this.$params()['id']) : null);
  protected $isEdit = computed(() => this.$id() !== null);
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe(data => {
          this.$form().patchValue({
            ...data,
            nivelRiesgoId: data.nivelRiesgo?.idNivelRiesgo ?? null,
          });
        });
      }
    });
  }

  protected err(name: string, code: string): boolean {
    const c = (this.$f() as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  operate() {
    const form = this.$form();
    const isEdit = this.$isEdit();
    const id = this.$id();

    if (form.invalid) return;

    const body = form.getRawValue();
    const { nivelRiesgoId, ...zonaData } = body;
    const obj = {
      ...zonaData,
      nivelRiesgo: { idNivelRiesgo: Number(nivelRiesgoId) },
    } as unknown as ZonaRiesgo;

    const operation$ = isEdit && id !== null ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/zonaRiesgo']),
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}
