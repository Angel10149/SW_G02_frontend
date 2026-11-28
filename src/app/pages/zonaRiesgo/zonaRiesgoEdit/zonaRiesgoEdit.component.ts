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
import { NivelRiesgo, ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { PATRON_CON_LETRA, PATRON_ENTERO, mensajeError, noBlank } from '../../../util/validadores';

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
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(120), Validators.pattern(PATRON_CON_LETRA) ]),
    distrito: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(PATRON_CON_LETRA) ]),
    nivelRiesgo: new FormControl<any>(null, [ Validators.required ]),
    poblacionEstimada: new FormControl<number | null>(null, [ Validators.min(0), Validators.max(10000000), Validators.pattern(PATRON_ENTERO) ]),
    latitud: new FormControl<number | null>(null, [ Validators.min(-90), Validators.max(90) ]),
    longitud: new FormControl<number | null>(null, [ Validators.min(-180), Validators.max(180) ]),
  }));

  protected readonly catNivelRiesgo: NivelRiesgo[] = [
    { idNivelRiesgo: 1, codigo: 'BAJO', nombre: 'Bajo', descripcion: 'Zona con baja susceptibilidad a inundaciones o movimientos en masa.' },
    { idNivelRiesgo: 2, codigo: 'MEDIO', nombre: 'Medio', descripcion: 'Zona con susceptibilidad moderada ante lluvias intensas; requiere vigilancia preventiva.' },
    { idNivelRiesgo: 3, codigo: 'ALTO', nombre: 'Alto', descripcion: 'Zona altamente expuesta a inundaciones, huaicos o desbordes de ríos durante El Niño Costero.' },
    { idNivelRiesgo: 4, codigo: 'MUY_ALTO', nombre: 'Muy alto', descripcion: 'Zona crítica con peligro inminente de afectación severa a la población e infraestructura.' },
  ];
  protected readonly cmpNivelRiesgo = (a: any, b: any) => a && b ? a.idNivelRiesgo === b.idNivelRiesgo : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id'] ? Number(this.$params()['id']) : null);
  protected $isEdit = computed(() => this.$id() !== null);
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe((data: any) => {
          this.$form().patchValue(data);
        });
      }
    });
  }

  protected err(name: string, code: string): boolean {
    const c = (this.$f() as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  // Evita el doble envío: mientras se guarda no se acepta otro clic
  protected readonly $guardando = signal(false);

  operate() {
    const form = this.$form();
    const isEdit = this.$isEdit();
    const id = this.$id();

    if (form.invalid || this.$guardando()) return;
    this.$guardando.set(true);

    const obj = form.getRawValue() as unknown as ZonaRiesgo;

    const operation$ = isEdit && id !== null ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/zonaRiesgo']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
