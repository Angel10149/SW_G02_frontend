import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../model/usuario';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  private url = `${environment.HOST}/v1/usuario`;

  //constructor(private http: HttpClient) {}
  private readonly http = inject(HttpClient);

  private readonly _usuarios = signal<Usuario[]>([]);
  private readonly _message = signal<string>('');

  readonly $usuariosChange = this._usuarios.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){    
    return this.http.get<Usuario[]>(this.url);
  }

  findById(id: number){
    return this.http.get<Usuario>(`${this.url}/${id}`);
  }

  save(usuario: Usuario){
    return this.http.post(this.url, usuario);
  }

  update(id: number, usuario: Usuario){
    return this.http.put(`${this.url}/${id}`, usuario);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  ////set////
  setusuarioChange(data: Usuario[]){
    this._usuarios.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
