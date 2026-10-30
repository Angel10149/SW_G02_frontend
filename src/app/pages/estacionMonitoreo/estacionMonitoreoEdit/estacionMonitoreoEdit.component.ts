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
import { EstacionMonitoreo } from '../../../model/estacionMonitoreo';
import { EstacionMonitoreoService } from '../../../services/estacionMonitoreo.service';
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
  selector: 'app-estacion-monitoreo-edit',
  styleUrl: './estacionMonitoreoEdit.component.css',
  templateUrl: './estacionMonitoreoEdit.component.html',
})
export class EstacionMonitoreoEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(EstacionMonitoreoService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);

  protected $form = signal(new FormGroup({
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(3), Validators.maxLength(120) ]),
    tipoId: new FormControl<number | null>(null, [ Validators.required, Validators.min(1) ]),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
  }));

  protected readonly $opt_zonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmp_zonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id'] ? Number(this.$params()['id']) : null);
  protected $isEdit = computed(() => this.$id() !== null);
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id !== null) {
        this.service.findById(id).subscribe((data: any) => {
          this.$form().patchValue({
            ...data,
            tipoId: data.tipo?.idTipo ?? null,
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
    const { tipoId, ...estacionData } = body;
    const obj = {
      ...estacionData,
      tipo: { idTipo: Number(tipoId) },
    } as unknown as EstacionMonitoreo;

    const operation$ = isEdit && id !== null ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/estacionMonitoreo']),
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}
