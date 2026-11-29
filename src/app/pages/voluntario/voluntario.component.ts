import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink, RouterOutlet } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { Voluntario } from '../../model/voluntario';
import { VoluntarioService } from '../../services/voluntario.service';
import { EvaluarPostulacionComponent } from './evaluar-postulacion/evaluar-postulacion.component';

@Component({
  imports: [
    DatePipe,
    MatButtonToggleModule,
    MatTooltipModule,
    MatTableModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    RouterOutlet,
    RouterLink,
  ],
  selector: 'app-voluntario',
  styleUrl: './voluntario.component.css',
  templateUrl: './voluntario.component.html',
})
export class VoluntarioComponent {

  private readonly service = inject(VoluntarioService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  protected $dataSource = signal(new MatTableDataSource<Voluntario>());
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  // Enlaza con el signal del service: cada cambio en la lista actualiza la tabla
  protected $list = this.service.$listChange;

  protected displayedColumns: string[] = ['id', 'nombre', 'apellido', 'documento', 'telefono', 'especialidad', 'ubicacion', 'mayorEdad', 'brigada', 'estadoPostulacion', 'actions'];

  // Bandeja de postulaciones: el operador filtra por estado del proceso
  protected readonly estadosPostulacion = [
    { valor: 'POSTULADO', etiqueta: 'Por revisar' },
    { valor: 'APROBADO', etiqueta: 'Aprobados' },
    { valor: 'RECHAZADO', etiqueta: 'Rechazados' },
  ];
  protected readonly $filtroEstado = signal<string>('POSTULADO');
  protected readonly $conteo = computed(() => {
    const c: Record<string, number> = { TODOS: this.$list().length, POSTULADO: 0, APROBADO: 0, RECHAZADO: 0 };
    this.$list().forEach(v => c[v.estadoPostulacion ?? 'POSTULADO']++);
    return c;
  });

  // Columnas con objeto anidado: se ordena por el campo que se muestra
  private readonly labels: Record<string, string> = {"brigada":"nombre"};

  constructor() {
    this.service.findAll().subscribe(data => this.service.setListChange(data));

    const ds = this.$dataSource();
    ds.filterPredicate = (row, filter) => JSON.stringify(row).toLowerCase().includes(filter);
    ds.sortingDataAccessor = (row: any, id: string) => {
      const v = row[id];
      if (v && typeof v === 'object') {
        return Array.isArray(v) ? v.length : (v[this.labels[id]] ?? '');
      }
      return v;
    };

    effect(() => {
      const data = this.$list();
      const p = this.$paginator();
      const s = this.$sort();
      const ds = this.$dataSource();

      const filtro = this.$filtroEstado();
      ds.data = filtro === 'TODOS' ? data : data.filter(v => (v.estadoPostulacion ?? 'POSTULADO') === filtro);
      ds.paginator = p;
      ds.sort = s;
    });

    effect(() => {
      const message = this.service.$messageChange();
      if (message) {
        this.snackBar.open(message, 'INFO', { duration: 2500, horizontalPosition: 'right', verticalPosition: 'top' });
        // La limpieza dentro de untracked no vuelve a disparar el effect
        untracked(() => this.service.setMessageChange(''));
      }
    });
  }

  applyFilter(e: any) {
    const filterValue = e.target.value;
    this.$dataSource().filter = filterValue.trim().toLowerCase();
  }

  protected etiquetaPostulacion(valor?: string): string {
    switch (valor) {
      case 'APROBADO': return 'Aprobado';
      case 'RECHAZADO': return 'Rechazado';
      default: return 'Por revisar';
    }
  }

  // Abre el diálogo de decisión; al cerrarse con éxito se recarga la bandeja
  protected evaluar(v: Voluntario, accion: 'APROBAR' | 'RECHAZAR') {
    this.dialog.open(EvaluarPostulacionComponent, { data: { voluntario: v, accion }, width: '460px' })
      .afterClosed()
      .subscribe(resultado => {
        if (!resultado) return;
        this.service.findAll().subscribe(data => this.service.setListChange(data));
        this.service.setMessageChange(accion === 'APROBAR'
          ? `${v.nombre} ${v.apellido} fue aprobado y asignado a ${resultado.brigada?.nombre}`
          : `Postulación de ${v.nombre} ${v.apellido} rechazada`);
      });
  }

  delete(id: number) {
    const ok = window.confirm('¿Seguro que desea eliminar este registro?');
    if (ok) {
      this.service.delete(id)
        .pipe(
          switchMap(() => this.service.findAll()),
          tap(data => this.service.setListChange(data)),
          tap(() => this.service.setMessageChange('ELIMINADO'))
        )
        .subscribe({
          error: () => this.service.setMessageChange('No se pudo eliminar: el registro tiene datos relacionados')
        });
    }
  }
}
