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
import { RecursoAyuda } from '../../../model/recursoAyuda';
import { RecursoAyudaService } from '../../../services/recursoAyuda.service';
import { PuntoAyuda } from '../../../model/puntoAyuda';
import { PuntoAyudaService } from '../../../services/puntoAyuda.service';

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
  selector: 'app-recursoAyuda-edit',
  styleUrl: './recursoAyudaEdit.component.css',
  templateUrl: './recursoAyudaEdit.component.html',
})
export class RecursoAyudaEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RecursoAyudaService);
  private readonly svcPuntoAyuda = inject(PuntoAyudaService);

  protected $form = signal(new FormGroup({
    idRecursoAyuda: new FormControl<number | null>(null, [ Validators.required, Validators.min(1) ]),
    puntoAyuda: new FormControl<any>(null, [ Validators.required ]),
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(2), Validators.maxLength(100) ]),
    cantidad: new FormControl<number | null>(null, [ Validators.required, Validators.min(0) ]),
    unidadMedida: new FormControl<string>('', [ Validators.required, Validators.maxLength(20) ]),
  }));

  protected readonly $opt_puntoAyuda = toSignal(this.svcPuntoAyuda.findAll(), { initialValue: [] as PuntoAyuda[] });
  protected readonly cmp_puntoAyuda = (a: any, b: any) => a && b ? a.idPuntoAyuda === b.idPuntoAyuda : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  protected $id = computed(() => this.$params()['id']);
  protected $isEdit = computed(() => !!this.$id());
  protected $f = computed(() => this.$form().controls);

  constructor() {
    // Este ID no es autogenerado en el backend: se sugiere el siguiente disponible
    if (!this.route.snapshot.params['id']) {
      this.service.findAll().subscribe(list => {
        const max = list.reduce((m, x) => Math.max(m, x.idRecursoAyuda ?? 0), 0);
        this.$form().controls.idRecursoAyuda.setValue(max + 1);
      });
    }
    effect(() => {
      const id = this.$id();
      if (id) {
        this.service.findById(id).subscribe((data: any) => {

          this.$form().patchValue(data);
          this.$form().controls.idRecursoAyuda.disable();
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

    const obj = body as RecursoAyuda;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/recursoAyuda']),
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}
