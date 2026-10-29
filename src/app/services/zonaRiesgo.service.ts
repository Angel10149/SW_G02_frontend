import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { ZonaRiesgo } from '../model/zonaRiesgo';

@Injectable({
  providedIn: 'root',
})
export class ZonaRiesgoService {

  private url = `${environment.HOST}/v1/zonaRiesgo`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<ZonaRiesgo[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<ZonaRiesgo[]>(this.url);
  }

  findById(id: number){
    return this.http.get<ZonaRiesgo>(`${this.url}/${id}`);
  }

  save(obj: ZonaRiesgo){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: ZonaRiesgo){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: ZonaRiesgo[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
