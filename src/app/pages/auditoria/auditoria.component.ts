import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal, viewChild } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { catchError, of } from 'rxjs';
import { Auditoria } from '../../model/auditoria';
import { AuditoriaService } from '../../services/auditoria.service';

@Component({
  imports: [
    DatePipe,
    MatTableModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
  ],
  selector: 'app-auditoria',
  styleUrl: './auditoria.component.css',
  templateUrl: './auditoria.component.html',
})
export class AuditoriaComponent {
  private readonly service = inject(AuditoriaService);

  protected $dataSource = signal(new MatTableDataSource<Auditoria>());
  protected $list = signal<Auditoria[]>([]);
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  protected displayedColumns: string[] = ['id', 'fecha', 'usuario', 'accion', 'entidad', 'detalle'];

  constructor() {
    this.service.findAll()
      .pipe(catchError(() => of([] as Auditoria[])))
      .subscribe(data => this.$list.set(data));

    const ds = this.$dataSource();
    ds.filterPredicate = (row, filter) => JSON.stringify(row).toLowerCase().includes(filter);

    effect(() => {
      const data = this.$list();
      const p = this.$paginator();
      const s = this.$sort();
      const ds = this.$dataSource();

      ds.data = data;
      ds.paginator = p;
      ds.sort = s;
    });
  }

  applyFilter(e: Event) {
    const filterValue = (e.target as HTMLInputElement).value;
    this.$dataSource().filter = filterValue.trim().toLowerCase();
  }
}
