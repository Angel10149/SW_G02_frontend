import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { SeguimientoPostulacion, Voluntario } from '../model/voluntario';

@Injectable({
  providedIn: 'root',
})
export class VoluntarioService {

  private url = `${environment.HOST}/v1/voluntario`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<Voluntario[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<Voluntario[]>(this.url);
  }

  findById(id: number){
    return this.http.get<Voluntario>(`${this.url}/${id}`);
  }

  save(obj: Voluntario){
    return this.http.post(this.url, obj);
  }

  postular(obj: Voluntario){
    return this.http.post<Voluntario>(`${this.url}/postular`, obj);
  }

  update(id: number, obj: Voluntario){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  // Evaluación de la postulación por el operador
  aprobar(id: number, idBrigada: number, observacion: string){
    return this.http.put<Voluntario>(`${this.url}/${id}/aprobar`, { idBrigada, observacion });
  }

  rechazar(id: number, observacion: string){
    return this.http.put<Voluntario>(`${this.url}/${id}/rechazar`, { observacion });
  }

  // Consulta pública del ciudadano con su número de postulación
  seguimiento(id: number){
    return this.http.get<SeguimientoPostulacion>(`${this.url}/seguimiento/${id}`);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: Voluntario[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
