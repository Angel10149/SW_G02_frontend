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
import { AuthService } from '../../../services/auth.service';
import { ReporteIncidente } from '../../../model/reporteIncidente';
import { ReporteIncidenteService } from '../../../services/reporteIncidente.service';
import { catchError, of } from 'rxjs';
import { LecturaMonitoreo } from '../../../model/lecturaMonitoreo';
import { LecturaMonitoreoService } from '../../../services/lecturaMonitoreo.service';
import { AvisoRequisitoComponent } from '../../../util/aviso-requisito.component';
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
    RouterLink,
    AvisoRequisitoComponent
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
  private readonly svcReporte = inject(ReporteIncidenteService);
  private readonly svcLectura = inject(LecturaMonitoreoService);
  protected readonly auth = inject(AuthService);

  protected $form = signal(new FormGroup({
    idAlerta: new FormControl<number | null>(null),
    zonaRiesgo: new FormControl<any>(null, [ Validators.required ]),
    tipoRiesgo: new FormControl<any>(null, [ Validators.required ]),
    // El emisor lo pone el servidor con el usuario de la sesión; aquí solo se muestra
    usuario: new FormControl<any>(null),
    reporteOrigen: new FormControl<ReporteIncidente | null>(null),
    lecturaOrigen: new FormControl<LecturaMonitoreo | null>(null),
    nivel: new FormControl<any>(null, [ Validators.required ]),
    descripcion: new FormControl<string>('', [ Validators.required, noBlank, Validators.minLength(5), Validators.maxLength(500), Validators.pattern(PATRON_CON_LETRA) ]),
    fechaEmision: new FormControl<string>({ value: this.ahora(), disabled: true }, [ Validators.required ]),
    enabled: new FormControl<boolean>(true),
  }));

  protected readonly $optZonaRiesgo = toSignal(this.svcZonaRiesgo.findAll(), { initialValue: [] as ZonaRiesgo[] });
  protected readonly cmpZonaRiesgo = (a: any, b: any) => a && b ? a.idZona === b.idZona : a === b;
  protected readonly $optTipoRiesgo = toSignal(this.svcTipoRiesgo.findAll(), { initialValue: [] as TipoRiesgo[] });
  protected readonly cmpTipoRiesgo = (a: any, b: any) => a && b ? a.id === b.id : a === b;
  // Reportes que se pueden vincular: los que siguen abiertos, más el que ya tenga la alerta
  private readonly $reportes = toSignal(
    this.svcReporte.findAll().pipe(catchError(() => of([] as ReporteIncidente[]))),
    { initialValue: [] as ReporteIncidente[] });
  protected readonly $optReporte = computed(() => {
    const actual = this.$reporteSel();
    return this.$reportes().filter(r =>
      ['PENDIENTE', 'EN_ATENCION'].includes(r.estado) || r.id === actual?.id);
  });
  protected readonly cmpReporte = (a: any, b: any) => a && b ? a.id === b.id : a === b;

  // Lecturas que se pueden vincular: solo las que superaron el umbral
  private readonly $lecturas = toSignal(
    this.svcLectura.findAll().pipe(catchError(() => of([] as LecturaMonitoreo[]))),
    { initialValue: [] as LecturaMonitoreo[] });
  protected readonly $optLectura = computed(() => this.$lecturas().filter(l => l.exedeUmbral));
  protected readonly cmpLectura = (a: any, b: any) => a && b ? a.idEstacion === b.idEstacion : a === b;
  protected readonly $reporteSel = signal<ReporteIncidente | null>(null);
  // Nombre del emisor que se muestra: el de la alerta al editar, el de la sesión al crear
  protected readonly $emisor = signal('');

  protected readonly catNivel: Nivel[] = [
    { idNivel: 1, codigo: 'Verde', nombre: 'Vigilancia', descripcion: 'Monitoreo preventivo; no se identifican condiciones de peligro inminente.' },
    { idNivel: 2, codigo: 'Amarillo', nombre: 'Prealerta', descripcion: 'Hay condiciones que requieren atención y preparación de la población.' },
    { idNivel: 3, codigo: 'Naranja', nombre: 'Alerta', descripcion: 'Existe riesgo alto; se deben activar medidas preventivas y coordinar recursos.' },
    { idNivel: 4, codigo: 'Rojo', nombre: 'Emergencia', descripcion: 'Peligro inminente o evento en curso; se requiere respuesta inmediata.' },
  ];
  protected readonly cmpNivel = (a: any, b: any) => a && b ? a.idNivel === b.idNivel : a === b;

  private readonly $params = toSignal(this.route.params, { initialValue: {} });
  private readonly $query = toSignal(this.route.queryParams, { initialValue: {} as any });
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
          this.$reporteSel.set(data.reporteOrigen ?? null);
          this.$emisor.set(data.usuario ? `${data.usuario.nombre ?? ''} ${data.usuario.apellido ?? ''}`.trim() || data.usuario.userName : '-');
        });
      }
    });

    // Al crear, el emisor es quien inició sesión
    effect(() => {
      if (this.$isEdit()) return;
      const s = this.auth.$session();
      this.$emisor.set(s ? `${s.nombre ?? ''} ${s.apellido ?? ''}`.trim() || s.userName : '');
    });

    // Si se llega desde la lista de lecturas (?lectura=ID), la alerta nace vinculada a esa lectura
    effect(() => {
      const idLectura = Number(this.$query()['lectura']);
      if (this.$isEdit() || !idLectura) return;
      this.svcLectura.findById(idLectura).subscribe(l => this.vincularLectura(l));
    });

    // Si se llega desde el detalle de un reporte (?reporte=ID), la alerta nace vinculada a él
    effect(() => {
      const idReporte = Number(this.$query()['reporte']);
      if (this.$isEdit() || !idReporte) return;
      this.svcReporte.findById(idReporte).subscribe(r => this.vincularReporte(r));
    });
  }

  // Al elegir el reporte de origen se proponen su zona y su descripción (el operador puede cambiarlas)
  protected vincularReporte(r: ReporteIncidente | null) {
    const f = this.$form().controls;
    f.reporteOrigen.setValue(r);
    this.$reporteSel.set(r);
    if (!r || this.$isEdit()) return;
    if (!f.zonaRiesgo.value && r.zona) f.zonaRiesgo.setValue(r.zona);
    if (!f.descripcion.value) {
      f.descripcion.setValue(`Según el reporte ciudadano N.° ${r.id}: ${r.descripcion}`.substring(0, 500));
    }
  }

  // Al elegir la lectura de origen se propone la zona de su estación y una descripción
  protected vincularLectura(l: LecturaMonitoreo | null) {
    const f = this.$form().controls;
    f.lecturaOrigen.setValue(l);
    if (!l || this.$isEdit()) return;
    const zona = l.estacionMonitoreo?.zonaRiesgo;
    if (!f.zonaRiesgo.value && zona) f.zonaRiesgo.setValue(zona);
    if (!f.descripcion.value) {
      f.descripcion.setValue(`Lectura de ${l.estacionMonitoreo?.nombre}: ${l.valor} ${l.unidadMedida}, por encima del umbral.`.substring(0, 500));
    }
  }

  // Volver al lugar de donde se vino: el detalle del reporte o la lista de alertas
  protected rutaVolver(): any[] {
    const idReporte = Number(this.$query()['reporte']);
    if (idReporte) return ['/pages/reporteIncidente/detalle', idReporte];
    return this.$query()['lectura'] ? ['/pages/lecturaMonitoreo'] : ['/pages/alerta'];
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
      next: () => this.router.navigate(this.rutaVolver()),
      error: (err) => {
        this.$guardando.set(false);
        this.service.setMessageChange(mensajeError(err));
      }
    });
  }
}
