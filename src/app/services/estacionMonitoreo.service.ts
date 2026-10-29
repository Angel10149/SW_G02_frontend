import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { EstacionMonitoreo } from '../model/estacionMonitoreo';

@Injectable({
  providedIn: 'root',
})
export class EstacionMonitoreoService {

  private url = `${environment.HOST}/v1/estacionMonitoreo`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<EstacionMonitoreo[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<EstacionMonitoreo[]>(this.url);
  }

  findById(id: number){
    return this.http.get<EstacionMonitoreo>(`${this.url}/${id}`);
  }

  save(obj: EstacionMonitoreo){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: EstacionMonitoreo){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: EstacionMonitoreo[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
