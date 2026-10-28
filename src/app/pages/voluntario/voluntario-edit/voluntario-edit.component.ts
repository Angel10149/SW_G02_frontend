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
import { Voluntario } from '../../../model/voluntario';
import { VoluntarioService } from '../../../services/voluntario.service';
import { Brigada } from '../../../model/brigada';
import { BrigadaService } from '../../../services/brigada.service';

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
  selector: 'app-voluntario-edit',
  styleUrl: './voluntario-edit.component.css',
  templateUrl: './voluntario-edit.component.html',
})
export class VoluntarioEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(VoluntarioService);
  private readonly svcBrigada = inject(BrigadaService);

  protected $form = signal(new FormGroup({
    id: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    apellido: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(80) ]),
    documento: new FormControl<string>('', [ Validators.required, Validators.minLength(8), Validators.maxLength(20), Validators.pattern('^[0-9A-Za-z]+$') ]),
    telefono: new FormControl<string>('', [ Validators.maxLength(20), Validators.pattern('^[0-9+ ]+$') ]),
    brigada: new FormControl<any>(null, [ Validators.required ]),
  }));

  protected readonly $opt_brigada = toSignal(this.svcBrigada.findAll(), { initialValue: [] as Brigada[] });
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

  operate() {
    const form = this.$form();
    const isEdit = this.$isEdit();
    const id = this.$id();

    if (form.invalid) return;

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
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}
