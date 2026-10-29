import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { TipoRiesgo } from '../model/tipoRiesgo';

@Injectable({
  providedIn: 'root',
})
export class TipoRiesgoService {

  private url = `${environment.HOST}/v1/tipoRiesgo`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<TipoRiesgo[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<TipoRiesgo[]>(this.url);
  }

  findById(id: number){
    return this.http.get<TipoRiesgo>(`${this.url}/${id}`);
  }

  save(obj: TipoRiesgo){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: TipoRiesgo){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: TipoRiesgo[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
