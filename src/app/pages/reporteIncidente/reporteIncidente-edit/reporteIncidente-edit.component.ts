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
import { ReporteIncidente } from '../../../model/reporteIncidente';
import { ReporteIncidenteService } from '../../../services/reporteIncidente.service';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { PATRON_CON_LETRA, PATRON_DOCUMENTO, PATRON_NOMBRE, PATRON_TELEFONO, mensajeError, noBlank } from '../../../util/validadores';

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
  selector: 'app-reporte-incidente-edit',
  styleUrl: './reporteIncidente-edit.component.css',
  templateUrl: './reporteIncidente-edit.component.html',
})
export class ReporteIncidenteEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ReporteIncidenteService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);

  protected $form = signal(new FormGroup({
    id: new FormControl<number | null>(null),
    zona: new FormControl<any>(null, [ Validators.required ]),
    nombreCiudadano: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    apellidoCiudadano: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    documentoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern(PATRON_DOCUMENTO) ]),
    telefonoCiudadano: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO) ]),
    descripcion: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(5), Validators.maxLength(500), Validators.pattern(PATRON_CON_LETRA) ]),
    fecha: new FormControl<string>({ value: this.ahora(), disabled: true }, [ Validators.required ]),
    estado: new FormControl<string>('PENDIENTE', [ Validators.required ]),
  }));

  protected readonly $opt_zona = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmp_zona = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;
  protected readonly opt_estado = ['PENDIENTE', 'EN_ATENCION', 'ATENDIDO', 'DESCARTADO'];

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe((data: any) => {
          if (data.fecha) data.fecha = String(data.fecha).substring(0, 16);
          this.$form().patchValue(data);
        });
      }
    });
  }

  protected err(name: string, code: string): boolean {
    const c = (this.$f() as any)[name];
    return !!(c?.errors?.[code] && c.touched);
  }

  // Valor inicial de los campos fecha y hora (formato datetime-local)
  private ahora(): string {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().substring(0, 16);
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
    if (!isEdit) {
      body.fecha = this.ahora() + ':00';
    } else if (body.fecha && body.fecha.length === 16) {
      body.fecha += ':00';
    }
    const obj = body as ReporteIncidente;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/reporteIncidente']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
