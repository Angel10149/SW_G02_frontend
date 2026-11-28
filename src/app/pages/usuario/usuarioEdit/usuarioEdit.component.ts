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
import { Rol, Usuario } from '../../../model/usuario';
import { UsuarioService } from '../../../services/usuario.service';
import { PATRON_NOMBRE, PATRON_USUARIO, mensajeError, noBlank } from '../../../util/validadores';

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
  selector: 'app-usuarioEdit',
  styleUrl: './usuarioEdit.component.css',
  templateUrl: './usuarioEdit.component.html',
})
export class UsuarioEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(UsuarioService);

  protected $form = signal(new FormGroup({
    idUsuario: new FormControl<number | null>(null),
    userName: new FormControl<string>('', [ Validators.required, Validators.minLength(4), Validators.maxLength(60), Validators.pattern(PATRON_USUARIO) ]),
    password: new FormControl<string>('', [ Validators.required, Validators.minLength(6), Validators.maxLength(120) ]),
    rol: new FormControl<any>(null, [ Validators.required ]),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(60), Validators.pattern(PATRON_NOMBRE) ]),
    apellido: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(60), Validators.pattern(PATRON_NOMBRE) ]),
    enabled: new FormControl<boolean>(true),
  }));

  protected readonly catRol: Rol[] = [
    { idRol: 1, codigo: 'ADMINISTRADOR', nombre: 'Administrador', descripcion: 'Gestiona usuarios, roles, permisos y la configuración general del sistema.' },
    { idRol: 2, codigo: 'OPERADOR_DEFENSA_CIVIL', nombre: 'Operador de Defensa Civil', descripcion: 'Revisa reportes, valida emergencias, gestiona alertas oficiales y coordina la atención de incidentes.' },
    { idRol: 3, codigo: 'BRIGADISTA', nombre: 'Brigadista', descripcion: 'Atiende emergencias asignadas, registra acciones realizadas y actualiza el estado de las intervenciones.' },
    { idRol: 4, codigo: 'CIUDADANO', nombre: 'Ciudadano', descripcion: 'Registra reportes de riesgos o emergencias y consulta alertas e información preventiva.' },
  ];
  protected readonly cmpRol = (a: any, b: any) => a && b ? a.idRol === b.idRol : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
  protected $f = computed(() => this.$form().controls);

  constructor() {
    effect(() => {
      const id = this.$id();
      const passCtrl = this.$form().controls.password;
      if (id) {
        passCtrl.setValidators([noBlank, Validators.minLength(6), Validators.maxLength(120)]);
        passCtrl.updateValueAndValidity();
        this.service.findById(id).subscribe((data: any) => {
          this.$form().patchValue(data);
        });
      } else {
        passCtrl.setValidators([Validators.required, noBlank, Validators.minLength(6), Validators.maxLength(120)]);
        passCtrl.updateValueAndValidity();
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

    const obj = body as Usuario;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setUsuarioChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/usuario']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
