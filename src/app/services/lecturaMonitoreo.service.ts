import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { LecturaMonitoreo } from '../model/lecturaMonitoreo';

@Injectable({
  providedIn: 'root',
})
export class LecturaMonitoreoService {

  private url = `${environment.HOST}/v1/lecturaMonitoreo`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<LecturaMonitoreo[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<LecturaMonitoreo[]>(this.url);
  }

  findById(id: number){
    return this.http.get<LecturaMonitoreo>(`${this.url}/${id}`);
  }

  save(obj: LecturaMonitoreo){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: LecturaMonitoreo){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: LecturaMonitoreo[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
