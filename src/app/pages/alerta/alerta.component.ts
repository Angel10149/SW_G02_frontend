import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink, RouterOutlet } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { Alerta } from '../../model/alerta';
import { AlertaService } from '../../services/alerta.service';

@Component({
  imports: [
    DatePipe,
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
  selector: 'app-alerta',
  styleUrl: './alerta.component.css',
  templateUrl: './alerta.component.html',
})
export class AlertaComponent {

  private readonly service = inject(AlertaService);
  private readonly snackBar = inject(MatSnackBar);

  protected $dataSource = signal(new MatTableDataSource<Alerta>());
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  // Enlaza con el signal del service: cada cambio en la lista actualiza la tabla
  protected $list = this.service.$listChange;

  protected displayedColumns: string[] = ['idAlerta', 'zonaRiesgo', 'tipoRiesgo', 'usuario', 'nivel', 'descripcion', 'fechaEmision', 'enabled', 'reporteOrigen', 'actions'];

  // Columnas con objeto anidado: se ordena por el campo que se muestra
  private readonly labels: Record<string, string> = {"zonaRiesgo":"nombre","tipoRiesgo":"nombre","usuario":"userName","nivel":"nombre"};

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
