import { Component, effect, inject, signal, viewChild } from '@angular/core';
import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../model/usuario';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSort } from '@angular/material/sort';

/**import { toSignal } from '@angular/core/rxjs-interop';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { Usuario } from '../../model/usuario';
import { UsuarioService } from '../../services/usuario.service';
import { RouterLink } from '@angular/router';**/


@Component({
  imports: [
    MatTableModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatButtonModule,
   // MatSort,
    //MatSortModule,
    //RouterLink,
  ],
  selector: 'app-usuario',
  styleUrl: './usuario.component.css',
  templateUrl: './usuario.component.html',
  
})
export class UsuarioComponent {
  private readonly usuarioService = inject(UsuarioService);
  
/**initialValue evita que el signal sea undefined antes de que
  // termine la petición HTTP.
  protected readonly $usuarios = toSignal(
    this.usuarioService.findAll(),
    {
      initialValue: []
    }
  );

// Fuente de datos utilizada por la tabla.
  protected readonly $dataSource = signal(
    new MatTableDataSource<Usuario>([])
  );

  // Referencias al paginador y al ordenamiento de Angular Material.
  protected readonly $paginator = viewChild(MatPaginator);
  protected readonly $sort = viewChild(MatSort);

  protected readonly displayedColumns: string[] = [
    'idUsuario',
    'userName',
    'password',
    'rol',
    'nombre',
    'apellido',
    'enabled',
    'acciones'
  ];

  constructor() {
    // Actualiza la tabla cuando llegan los usuarios o cuando
    // Angular obtiene las referencias del paginador y del ordenamiento.
    effect(() => {
      const data = this.$usuarios();
      const paginator = this.$paginator();
      const sort = this.$sort();
      const dataSource = this.$dataSource();

      // data siempre es un arreglo gracias a initialValue: [].
      dataSource.data = data;

      // Las referencias pueden no existir durante la primera ejecución.
      if (paginator) {
        dataSource.paginator = paginator;
      }

      if (sort) {
        dataSource.sort = sort;
      }
    });**/

    

  protected $usuarios = toSignal<Usuario[]>(this.usuarioService.findAll());
  protected $dataSource = signal(new MatTableDataSource<Usuario>());
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  //@ViewChild(MatPaginator) paginator: MatPaginator;
  //@ViewChild(MatSort) sort: MatSort;

  protected displayedColumns: string[] = ['idUsuario', 'userName', 'password', 'rol', 'nombre', 'apellido', 'enabled', 'acciones'];

  //Esta escuchando los signals de pacientes, paginador y sort para actualizar la tabla cada vez que haya un cambio
  constructor() {
    effect( () => {
      const data = this.$usuarios();
      const p = this.$paginator();
      const s = this.$sort();
      const ds = this.$dataSource();
      
      ds.data = data;
      ds.paginator = p;
      ds.sort = s;
    });    
  }


  applyFilter(e: any){
   const filterValue = e.target.value;
   this.$dataSource().filter = filterValue.trim().toLowerCase();
  } 

  /**
   *  //protected patients: Patient[] = [];
  protected $dataSource = signal(new MatTableDataSource<Patient>());
  //protected dataSource2$ = new Observable<MatTableDataSource<Patient>>();
  protected displayedColumns: string[] = ['idPatient', 'firstName', 'lastName', 'dni'];

  private readonly patientService = inject(PatientService);

  /*ngOnInit(): void {
    this.patientService.findAll().subscribe(data => {
      this.$dataSource.set(new MatTableDataSource<Patient>(data));
    });
  }*/
}
