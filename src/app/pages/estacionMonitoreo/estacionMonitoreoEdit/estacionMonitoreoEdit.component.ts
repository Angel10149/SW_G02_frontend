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
import { EstacionMonitoreo, Tipo } from '../../../model/estacionMonitoreo';
import { EstacionMonitoreoService } from '../../../services/estacionMonitoreo.service';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { PATRON_CON_LETRA, mensajeError, noBlank } from '../../../util/validadores';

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
    idEstacionMonitoreo: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(120), Validators.pattern(PATRON_CON_LETRA) ]),
    tipo: new FormControl<any>(null, [ Validators.required ]),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
  }));

  protected readonly catTipo: Tipo[] = [
    { idTipo: 1, codigo: 'PLUVIOMETRICA', nombre: 'Pluviométrica', descripcion: 'Estación destinada a medir la cantidad e intensidad de las precipitaciones (lluvias).' },
    { idTipo: 2, codigo: 'HIDROMETRICA', nombre: 'Hidrométrica', descripcion: 'Estación ubicada en ríos o quebradas para monitorear el nivel y caudal del agua.' },
    { idTipo: 3, codigo: 'METEOROLOGICA', nombre: 'Meteorológica', descripcion: 'Estación que registra variables climáticas como temperatura, humedad y velocidad del viento.' },
    { idTipo: 4, codigo: 'HIDROLOGICA', nombre: 'Hidrológica', descripcion: 'Estación de monitoreo integral del comportamiento de cuencas y cuerpos de agua.' },
  ];
  protected readonly cmpTipo = (a: any, b: any) => a && b ? a.idTipo === b.idTipo : a === b;

  protected readonly $optZonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmpZonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id'] ? Number(this.$params()['id']) : null);
  protected $isEdit = computed(() => this.$id() !== null);
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id !== null) {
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

    const obj = form.getRawValue() as unknown as EstacionMonitoreo;

    const operation$ = isEdit && id !== null ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/estacionMonitoreo']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
