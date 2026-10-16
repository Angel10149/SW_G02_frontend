import { Component, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../model/usuario';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { MatSort } from '@angular/material/sort';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { switchMap, tap } from 'rxjs';



@Component({
  imports: [
    MatTableModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatButtonModule,
    RouterOutlet,
    RouterLink,
  ],
  selector: 'app-usuario',
  styleUrl: './usuario.component.css',
  templateUrl: './usuario.component.html',
})
  
export class UsuarioComponent {
  private readonly usuariosService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);
  
   //protected $patients = toSignal<Patient[]>(this.patientService.findAll());
  protected $dataSource = signal(new MatTableDataSource<Usuario>());
  protected $paginator = viewChild(MatPaginator);
  protected $sort = viewChild(MatSort);

  //Enlaza con el signal del service para que cada vez que haya un cambio en los usuarios, se actualice la tabla
  protected $usuarios = this.usuariosService.$usuariosChange;
  // protected $patients = this.patientService.$listChange;
  protected displayedColumns: string[] = ['idUsuario', 'userName', 'password', 'rol', 'nombre', 'apellido', 'enabled', 'acciones'];
  //Esta escuchando los signals de pacientes, paginador y sort para actualizar la tabla cada vez que haya un cambio
  constructor() {
    this.usuariosService.findAll().subscribe(data => this.usuariosService.setusuarioChange(data));

    effect( () => {
      const data = this.$usuarios();
      const p = this.$paginator();
      const s = this.$sort();
      const ds = this.$dataSource();
      
      ds.data = data;
      ds.paginator = p;
      ds.sort = s;
    });    

    effect(() => {
      const message = this.usuariosService.$messageChange();
      if(message){
        this.snackBar.open(message, 'INFO', {duration: 2000, horizontalPosition: 'right', verticalPosition: 'top'});
        //this.usuariosService.setMessageChange('');
        //esta limpieza no activa el rastreo del effect, no entra a un bucle infinito
        untracked( () => this.usuariosService.setMessageChange('') );
      }
    });    
  }


  applyFilter(e: any){
   const filterValue = e.target.value;
   this.$dataSource().filter = filterValue.trim().toLowerCase();
  } 

  delete(idUsuario: number){
    const ok = window.confirm('Are you sure to delete?');
    if(ok){
      this.usuariosService.delete(idUsuario)
      .pipe(
        switchMap( () => this.usuariosService.findAll() ),
        tap( data => this.usuariosService.setusuarioChange(data) ),
        tap( () => this.usuariosService.setMessageChange('DELETED') )
      )
      .subscribe();
    }
  }
}
