import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { PuntoAyuda } from '../model/puntoAyuda';

@Injectable({
  providedIn: 'root',
})
export class PuntoAyudaService {

  private url = `${environment.HOST}/v1/puntoAyuda`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<PuntoAyuda[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<PuntoAyuda[]>(this.url);
  }

  findById(id: number){
    return this.http.get<PuntoAyuda>(`${this.url}/${id}`);
  }

  save(obj: PuntoAyuda){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: PuntoAyuda){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: PuntoAyuda[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
