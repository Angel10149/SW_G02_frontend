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
import { RecursoAyuda } from '../../../model/recursoAyuda';
import { RecursoAyudaService } from '../../../services/recursoAyuda.service';
import { PuntoAyuda } from '../../../model/puntoAyuda';
import { PuntoAyudaService } from '../../../services/puntoAyuda.service';
import { PATRON_CON_LETRA, PATRON_ENTERO, mensajeError, noBlank } from '../../../util/validadores';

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
    idRecursoAyuda: new FormControl<number | null>(null),
    puntoAyuda: new FormControl<any>(null, [ Validators.required ]),
    nombre: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(2), Validators.maxLength(100), Validators.pattern(PATRON_CON_LETRA) ]),
    cantidad: new FormControl<number | null>(null, [ Validators.required, Validators.min(0), Validators.max(1000000), Validators.pattern(PATRON_ENTERO) ]),
    unidadMedida: new FormControl<string>('', [ Validators.required, noBlank, Validators.maxLength(20) ]),
  }));

  protected readonly $optPuntoAyuda = toSignal(this.svcPuntoAyuda.findAll(), { initialValue: [] as PuntoAyuda[] });
  protected readonly cmpPuntoAyuda = (a: any, b: any) => a && b ? a.idPuntoAyuda === b.idPuntoAyuda : a === b;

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
    const obj = body as RecursoAyuda;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/recursoAyuda']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
