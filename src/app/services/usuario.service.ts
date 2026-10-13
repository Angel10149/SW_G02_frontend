import { inject, Service } from '@angular/core';
//import { Injectable, inject } from '@angular/core';

import { environment } from '../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../model/usuario';

@Service()
// Injectable registra el servicio en el sistema de inyección de Angular.
/**@Injectable({
  providedIn: 'root'
})*/

export class UsuarioService {
  //private readonly http = inject(HttpClient);
  
  private url = `${environment.HOST}/v1/usuario`;

  //constructor(private http: HttpClient) {}
  private readonly http = inject(HttpClient);

  /** URL del endpoint utilizado para obtener los usuarios.
  private readonly url = `${environment.HOST}/v1/usuario`;
  **/
  findAll(){    
    return this.http.get<Usuario[]>(this.url);
  }
}
