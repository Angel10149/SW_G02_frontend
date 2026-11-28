import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Voluntario } from '../../../model/voluntario';
import { VoluntarioService } from '../../../services/voluntario.service';
import { Brigada } from '../../../model/brigada';
import { BrigadaService } from '../../../services/brigada.service';
import { PATRON_CON_LETRA, PATRON_NOMBRE, PATRON_TELEFONO, mensajeError } from '../../../util/validadores';

// Rechaza textos que solo tienen espacios (p. ej. "   ")
const noBlank: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  typeof c.value === 'string' && c.value.length > 0 && c.value.trim().length === 0 ? { required: true } : null;

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatSelectModule,
    RouterLink
  ],
  selector: 'app-voluntario-edit',
  styleUrl: './voluntario-edit.component.css',
  templateUrl: './voluntario-edit.component.html',
})
export class VoluntarioEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(VoluntarioService);
  private readonly svcBrigada = inject(BrigadaService);

  protected readonly especialidades = [
    'Salud/Medicina',
    'Primeros auxilios',
    'Rescate',
    'Logística',
    'Apoyo general',
  ];

  protected $form = signal(new FormGroup({
    id: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    apellido: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(80), Validators.pattern(PATRON_NOMBRE) ]),
    // DNI (8 dígitos) o carné de extranjería (9 a 12 letras/números), opcional; misma regla que el backend
    documento: new FormControl<string>('', [ Validators.pattern('^([0-9]{8}|[A-Za-z0-9]{9,12})$') ]),
    // Números, espacios, +, - y paréntesis; misma regla que el backend
    telefono: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO) ]),
    especialidad: new FormControl<string>('', [ Validators.required, noBlank, Validators.maxLength(80) ]),
    ubicacion: new FormControl<string>('', [ Validators.required, noBlank, Validators.maxLength(120), Validators.pattern(PATRON_CON_LETRA) ]),
    mayorEdad: new FormControl<boolean>(false, [ Validators.requiredTrue ]),
    brigada: new FormControl<any>(null),
  }));

  // Si la lista de brigadas no carga (backend apagado o sesión vencida) queda vacía y el formulario sigue funcionando
  protected readonly $opt_brigada = toSignal(this.svcBrigada.findAll().pipe(catchError(() => of([] as Brigada[]))), { initialValue: [] as Brigada[] });
  protected readonly cmp_brigada = (a: any, b: any) => a && b ? a.id === b.id : a === b;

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

    const obj = body as Voluntario;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/voluntario']),
      // Muestra el mensaje que envía el backend (p. ej. documento duplicado); si no hay, el genérico
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
