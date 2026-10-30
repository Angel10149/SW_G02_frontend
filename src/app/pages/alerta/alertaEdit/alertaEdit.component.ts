import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { AlertaService } from '../../../services/alerta.service';
import { Alerta } from '../../../model/alerta';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { TipoRiesgo } from '../../../model/tipoRiesgo';
import { TipoRiesgoService } from '../../../services/tipoRiesgo.service';
import { Usuario } from '../../../model/usuario';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatSlideToggleModule,
    RouterLink
  ],
  selector: 'app-alerta-edit',
  styleUrl: './alertaEdit.component.css',
  templateUrl: './alertaEdit.component.html',
})
export class AlertaEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(AlertaService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);
  private readonly svcTipoRiesgo = inject(TipoRiesgoService);
  private readonly svcUsuario = inject(UsuarioService);

  protected $form = signal(new FormGroup({
    idAlerta: new FormControl<number | null>(null, [ Validators.required, Validators.min(1) ]),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
    tipoRiesgo: new FormControl<any>(null, [ Validators.required ]),
    usuario: new FormControl<any>(null, [ Validators.required ]),
    nivel: new FormControl<any>(null, [ Validators.required ]),
    descripcion: new FormControl<string>('', [ Validators.required, Validators.minLength(5), Validators.maxLength(120) ]),
    fechaEmision: new FormControl<string>(this.ahora(), [ Validators.required ]),
    enabled: new FormControl<boolean>(true),
  }));

  protected readonly $opt_zonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmp_zonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;
  protected readonly $opt_tipoRiesgo = toSignal(this.svcTipoRiesgo.findAll(), { initialValue: [] as TipoRiesgo[] });
  protected readonly cmp_tipoRiesgo = (a: any, b: any) => a && b ? a.id === b.id : a === b;
  protected readonly $opt_usuario = toSignal(this.svcUsuario.findAll(), { initialValue: [] as Usuario[] });
  protected readonly cmp_usuario = (a: any, b: any) => a && b ? a.idUsuario === b.idUsuario : a === b;
  protected readonly cmp_nivel = (a: any, b: any) => a && b ? a.idNivel === b.idNivel : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
  protected $f = computed(() => this.$form().controls);

  constructor() {
    // Este ID no es autogenerado en el backend: se sugiere el siguiente disponible
    if (!this.route.snapshot.params['id']) {
      this.service.findAll().subscribe(list => {
        const max = list.reduce((m, x) => Math.max(m, x.idAlerta ?? 0), 0);
        this.$form().controls.idAlerta.setValue(max + 1);
      });
    }
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe((data: any) => {
          if (data.fechaEmision) data.fechaEmision = String(data.fechaEmision).substring(0, 16);
          this.$form().patchValue(data);
          this.$form().controls.idAlerta.disable();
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

  operate() {
    const form = this.$form();
    const isEdit = this.$isEdit();
    const id = this.$id();

    if (form.invalid) return;

    const body: any = form.getRawValue();
    if (body.fechaEmision && body.fechaEmision.length === 16) body.fechaEmision += ':00';
    const obj = body as Alerta;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/alerta']),
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}
