import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Alerta } from '../model/alerta';

@Injectable({
  providedIn: 'root',
})
export class AlertaService {
  private readonly url = `${environment.HOST}/v1/alerta`;
  private readonly http = inject(HttpClient);
  private readonly _list = signal<Alerta[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll() {
    return this.http.get<Alerta[]>(this.url);
  }

  findVigentes() {
    return this.http.get<Alerta[]>(`${this.url}/vigentes`);
  }

  // Alertas emitidas a partir de un reporte ciudadano
  findByReporte(idReporte: number) {
    return this.http.get<Alerta[]>(`${this.url}/reporte/${idReporte}`);
  }

  findById(id: number) {
    return this.http.get<Alerta>(`${this.url}/${id}`);
  }

  save(alerta: Alerta) {
    return this.http.post(this.url, alerta);
  }

  update(id: number, alerta: Alerta) {
    return this.http.put(`${this.url}/${id}`, alerta);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: Alerta[]) {
    this._list.set(data);
  }

  setMessageChange(message: string) {
    this._message.set(message);
  }
}
