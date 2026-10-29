import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { TipoRiesgo } from '../../../model/tipoRiesgo';
import { TipoRiesgoService } from '../../../services/tipo-riesgo.service';


@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    RouterLink
  ],
  selector: 'app-tipo-riesgo-edit',
  styleUrl: './tipo-riesgo-edit.component.css',
  templateUrl: './tipo-riesgo-edit.component.html',
})
export class TipoRiesgoEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(TipoRiesgoService);

  protected $form = signal(new FormGroup({
    id: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', [ Validators.required, Validators.minLength(3), Validators.maxLength(80) ]),
    descripcion: new FormControl<string>('', [ Validators.maxLength(255) ]),
  }));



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

    const obj = body as TipoRiesgo;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/tipo-riesgo']),
      error: () => this.service.setMessageChange('No se pudo guardar. Revise los datos e intente de nuevo')
    });
  }
}