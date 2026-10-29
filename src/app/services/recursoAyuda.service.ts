import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { RecursoAyuda } from '../model/recursoAyuda';

@Injectable({
  providedIn: 'root',
})
export class RecursoAyudaService {
  private readonly url = `${environment.HOST}/v1/recursoAyuda`;
  private readonly http = inject(HttpClient);
  private readonly _list = signal<RecursoAyuda[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll() {
    return this.http.get<RecursoAyuda[]>(this.url);
  }

  findById(id: number) {
    return this.http.get<RecursoAyuda>(`${this.url}/${id}`);
  }

  save(recursoAyuda: RecursoAyuda) {
    return this.http.post(this.url, recursoAyuda);
  }

  update(id: number, recursoAyuda: RecursoAyuda) {
    return this.http.put(`${this.url}/${id}`, recursoAyuda);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: RecursoAyuda[]) {
    this._list.set(data);
  }

  setMessageChange(message: string) {
    this._message.set(message);
  }
}
