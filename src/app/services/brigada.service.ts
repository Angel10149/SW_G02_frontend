import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Brigada } from '../model/brigada';

@Injectable({
  providedIn: 'root',
})
export class BrigadaService {

  private url = `${environment.HOST}/v1/brigada`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<Brigada[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<Brigada[]>(this.url);
  }

  findById(id: number){
    return this.http.get<Brigada>(`${this.url}/${id}`);
  }

  save(obj: Brigada){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: Brigada){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: Brigada[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
