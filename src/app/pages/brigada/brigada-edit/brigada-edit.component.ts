import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Brigada } from '../../../model/brigada';
import { BrigadaService } from '../../../services/brigada.service';
import { ZonaRiesgo } from '../../../model/zonaRiesgo';
import { ZonaRiesgoService } from '../../../services/zonaRiesgo.service';
import { PATRON_CON_LETRA, mensajeError } from '../../../util/validadores';

// Rechaza textos que solo tienen espacios (p. ej. "   ")
const noBlank: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  typeof c.value === 'string' && c.value.length > 0 && c.value.trim().length === 0 ? { required: true } : null;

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
  selector: 'app-brigada-edit',
  styleUrl: './brigada-edit.component.css',
  templateUrl: './brigada-edit.component.html',
})
export class BrigadaEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(BrigadaService);
  private readonly svcZonaRiesgo = inject(ZonaRiesgoService);

  protected $form = signal(new FormGroup({
    id: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(PATRON_CON_LETRA) ]),
    tipo: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(PATRON_CON_LETRA) ]),
    zona: new FormControl<any>(null, [ Validators.required ]),
  }));

  // Si la lista de zonas no carga (backend apagado o sesión vencida) queda vacía y el formulario sigue funcionando
  protected readonly $opt_zona = toSignal(this.svcZonaRiesgo.findAll().pipe(catchError(() => of([] as ZonaRiesgo[]))), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmp_zona = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;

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

    const obj = body as Brigada;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/brigada']),
      // Muestra el mensaje que envía el backend (p. ej. zona inexistente); si no hay, el genérico
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
