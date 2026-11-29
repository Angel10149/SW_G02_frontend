import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';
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
import { PuntoAyuda, TipoPuntoAyuda } from '../../../model/puntoAyuda';
import { PuntoAyudaService } from '../../../services/puntoAyuda.service';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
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
    RouterLink,
    AvisoRequisitoComponent
  ],
  selector: 'app-puntoAyudaEdit',
  styleUrl: './puntoAyudaEdit.component.css',
  templateUrl: './puntoAyudaEdit.component.html',
})
export class PuntoAyudaEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(PuntoAyudaService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);

  protected $form = signal(new FormGroup({
    idPuntoAyuda: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(120), Validators.pattern(PATRON_CON_LETRA) ]),
    tipoPuntoAyuda: new FormControl<any>(null, [ Validators.required ]),
    direccion: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(200), Validators.pattern(PATRON_CON_LETRA) ]),
    capacidad: new FormControl<number | null>(null, [ Validators.required, Validators.min(1), Validators.max(100000), Validators.pattern(PATRON_ENTERO) ]),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
  }));

  protected readonly catTipoPuntoAyuda: TipoPuntoAyuda[] = [
    { idTipoPuntoAyuda: 1, codigo: 'ALBERGUE_TEMPORAL', nombre: 'Albergue temporal', descripcion: 'Espacio habilitado para alojar temporalmente a personas afectadas o evacuadas.' },
    { idTipoPuntoAyuda: 2, codigo: 'CENTRO_SALUD', nombre: 'Centro de salud', descripcion: 'Establecimiento donde se brinda atención médica y primeros auxilios.' },
    { idTipoPuntoAyuda: 3, codigo: 'PUNTO_DISTRIBUCION', nombre: 'Punto de distribución', descripcion: 'Lugar donde se entregan víveres, agua, medicamentos y otros suministros.' },
    { idTipoPuntoAyuda: 4, codigo: 'PUNTO_EVACUACION', nombre: 'Punto de evacuación', descripcion: 'Lugar seguro donde se reúnen las personas evacuadas durante una emergencia.' },
  ];
  protected readonly cmpTipoPuntoAyuda = (a: any, b: any) => a && b ? a.idTipoPuntoAyuda === b.idTipoPuntoAyuda : a === b;
  protected readonly $optZonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmpZonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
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

    const body: any = form.getRawValue();

    const obj = body as PuntoAyuda;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/puntoAyuda']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
