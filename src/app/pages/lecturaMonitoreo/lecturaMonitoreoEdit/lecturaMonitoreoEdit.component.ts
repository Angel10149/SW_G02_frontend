import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';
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
import { LecturaMonitoreo } from '../../../model/lecturaMonitoreo';
import { LecturaMonitoreoService } from '../../../services/lecturaMonitoreo.service';
import { EstacionMonitoreo } from '../../../model/estacionMonitoreo';
import { EstacionMonitoreoService } from '../../../services/estacionMonitoreo.service';
import { mensajeError, noBlank } from '../../../util/validadores';

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatSlideToggleModule,
    RouterLink,
    AvisoRequisitoComponent
  ],
  selector: 'app-lecturaMonitoreoEdit',
  styleUrl: './lecturaMonitoreoEdit.component.css',
  templateUrl: './lecturaMonitoreoEdit.component.html',
})
export class LecturaMonitoreoEditComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(LecturaMonitoreoService);
  private readonly svcEstacionMonitoreo = inject(EstacionMonitoreoService);

  protected $form = signal(new FormGroup({
    idEstacion: new FormControl<number | null>(null),
    estacionMonitoreo: new FormControl<any>(null, [ Validators.required ]),
    valor: new FormControl<number | null>(null, [ Validators.required, Validators.min(-1000), Validators.max(100000) ]),
    unidadMedida: new FormControl<string>('', [ Validators.required, noBlank, Validators.maxLength(30) ]),
    fecha: new FormControl<string>({ value: this.ahora(), disabled: true }, [ Validators.required ]),
    exedeUmbral: new FormControl<boolean>(false),
  }));

  protected readonly $optEstacionMonitoreo = toSignal(this.svcEstacionMonitoreo.findAll(), { initialValue: [] as EstacionMonitoreo[] });
  protected readonly cmpEstacionMonitoreo = (a: any, b: any) => a && b ? a.idEstacionMonitoreo === b.idEstacionMonitoreo : a === b;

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
    const obj = body as LecturaMonitoreo;

    const operation$ = isEdit ? this.service.update(id, obj) : this.service.save(obj);

    operation$.pipe(
      switchMap(() => this.service.findAll()),
      tap(data => this.service.setListChange(data)),
      tap(() => this.service.setMessageChange(isEdit ? 'ACTUALIZADO' : 'CREADO'))
    )
    .subscribe({
      next: () => this.router.navigate(['/pages/lecturaMonitoreo']),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
