import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink, RouterOutlet } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { ReporteIncidente } from '../../model/reporteIncidente';
import { ReporteIncidenteService } from '../../services/reporteIncidente.service';

@Component({
  imports: [
    DatePipe,
    MatTableModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    RouterOutlet,
    RouterLink,
  ],
  selector: 'app-reporte-incidente',
  styleUrl: './reporteIncidente.component.css',
  templateUrl: './reporteIncidente.component.html',
})
export class ReporteIncidenteComponent {

  private readonly service = inject(ReporteIncidenteService);
  private readonly snackBar = inject(MatSnackBar);

  protected $dataSource = signal(new MatTableDataSource<ReporteIncidente>());
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  // Enlaza con el signal del service: cada cambio en la lista actualiza la tabla
  protected $list = this.service.$listChange;

  protected displayedColumns: string[] = ['id', 'zona', 'nombreCiudadano', 'apellidoCiudadano', 'documentoCiudadano', 'telefonoCiudadano', 'descripcion', 'fecha', 'estado', 'actions'];

  protected readonly estados = [
    { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
    { valor: 'EN_ATENCION', etiqueta: 'En atención' },
    { valor: 'ATENDIDO', etiqueta: 'Atendido' },
    { valor: 'DESCARTADO', etiqueta: 'Descartado' },
  ];

  // Columnas con objeto anidado: se ordena por el campo que se muestra
  private readonly labels: Record<string, string> = {"zona":"nombre"};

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

      ds.data = data;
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

  protected etiquetaEstado(valor: string): string {
    return this.estados.find(e => e.valor === valor)?.etiqueta ?? valor;
  }

  protected cambiarEstado(row: ReporteIncidente, nuevoEstado: string) {
    if (row.estado === nuevoEstado) return;

    const actualizado: ReporteIncidente = { ...row, estado: nuevoEstado };
    this.service.update(row.id, actualizado)
      .pipe(
        switchMap(() => this.service.findAll()),
        tap(data => this.service.setListChange(data)),
        tap(() => this.service.setMessageChange(`Estado actualizado a "${this.etiquetaEstado(nuevoEstado)}"`))
      )
      .subscribe({
        error: () => this.service.setMessageChange('No se pudo actualizar el estado del reporte')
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
