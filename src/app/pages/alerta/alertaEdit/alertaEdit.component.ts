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
import { Alerta, Nivel } from '../../../model/alerta';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { TipoRiesgo } from '../../../model/tipoRiesgo';
import { TipoRiesgoService } from '../../../services/tipoRiesgo.service';
import { Usuario } from '../../../model/usuario';
import { UsuarioService } from '../../../services/usuario.service';
import { AuthService } from '../../../services/auth.service';
import { PATRON_CON_LETRA, mensajeError, noBlank } from '../../../util/validadores';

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
  selector: 'app-alertaEdit',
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
  private readonly auth = inject(AuthService);

  protected $form = signal(new FormGroup({
    idAlerta: new FormControl<number | null>(null),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
    tipoRiesgo: new FormControl<any>(null, [ Validators.required ]),
    usuario: new FormControl<any>(null, [ Validators.required ]),
    nivel: new FormControl<any>(null, [ Validators.required ]),
    descripcion: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(5), Validators.maxLength(500), Validators.pattern(PATRON_CON_LETRA) ]),
    fechaEmision: new FormControl<string>({ value: this.ahora(), disabled: true }, [ Validators.required ]),
    enabled: new FormControl<boolean>(true),
  }));

  protected readonly $optZonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmpZonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;
  protected readonly $optTipoRiesgo = toSignal(this.svcTipoRiesgo.findAll(), { initialValue: [] as TipoRiesgo[] });
  protected readonly cmpTipoRiesgo = (a: any, b: any) => a && b ? a.id === b.id : a === b;
  protected readonly $optUsuario = toSignal(this.svcUsuario.findAll(), { initialValue: [] as Usuario[] });
  protected readonly cmpUsuario = (a: any, b: any) => a && b ? a.idUsuario === b.idUsuario : a === b;

  protected readonly catNivel: Nivel[] = [
    { idNivel: 1, codigo: 'Verde', nombre: 'Vigilancia', descripcion: 'Monitoreo preventivo; no se identifican condiciones de peligro inminente.' },
    { idNivel: 2, codigo: 'Amarillo', nombre: 'Prealerta', descripcion: 'Hay condiciones que requieren atención y preparación de la población.' },
    { idNivel: 3, codigo: 'Naranja', nombre: 'Alerta', descripcion: 'Existe riesgo alto; se deben activar medidas preventivas y coordinar recursos.' },
    { idNivel: 4, codigo: 'Rojo', nombre: 'Emergencia', descripcion: 'Peligro inminente o evento en curso; se requiere respuesta inmediata.' },
  ];
  protected readonly cmpNivel = (a: any, b: any) => a && b ? a.idNivel === b.idNivel : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe((data: any) => {
          if (data.fechaEmision) data.fechaEmision = String(data.fechaEmision).substring(0, 16);
          this.$form().patchValue(data);
        });
      }
    });

    // Al crear una nueva alerta, preselecciona automáticamente al usuario logueado
    effect(() => {
      if (this.$isEdit()) return;
      const ctrl = this.$form().controls.usuario;
      if (ctrl.value) return;
      const currentUserName = this.auth.$session()?.userName;
      const match = this.$optUsuario().find(u => u.userName === currentUserName);
      if (match) {
        ctrl.setValue(match);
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
      body.fechaEmision = this.ahora() + ':00';
    } else if (body.fechaEmision && body.fechaEmision.length === 16) {
      body.fechaEmision += ':00';
    }
    const obj = body as Alerta;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/alerta']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
