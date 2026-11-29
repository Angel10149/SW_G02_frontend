import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HistorialReporte, SeguimientoReporte } from '../model/historialReporte';
import { ReporteIncidente } from '../model/reporteIncidente';

@Injectable({
  providedIn: 'root',
})
export class ReporteIncidenteService {

  private url = `${environment.HOST}/v1/reporteIncidente`;

  private readonly http = inject(HttpClient);

  private readonly _list = signal<ReporteIncidente[]>([]);
  private readonly _message = signal<string>('');

  readonly $listChange = this._list.asReadonly();
  readonly $messageChange = this._message.asReadonly();

  findAll(){
    return this.http.get<ReporteIncidente[]>(this.url);
  }

  findById(id: number){
    return this.http.get<ReporteIncidente>(`${this.url}/${id}`);
  }

  save(obj: ReporteIncidente){
    return this.http.post(this.url, obj);
  }

  update(id: number, obj: ReporteIncidente){
    return this.http.put(`${this.url}/${id}`, obj);
  }

  // El operador atiende el reporte: nuevo estado y qué se hizo
  cambiarEstado(id: number, estado: string, observacion: string){
    return this.http.put<ReporteIncidente>(`${this.url}/${id}/estado`, { estado, observacion });
  }

  historial(id: number){
    return this.http.get<HistorialReporte[]>(`${this.url}/${id}/historial`);
  }

  // Consulta pública del ciudadano con el número de su reporte
  seguimiento(id: number){
    return this.http.get<SeguimientoReporte>(`${this.url}/seguimiento/${id}`);
  }

  delete(id: number){
    return this.http.delete(`${this.url}/${id}`);
  }

  setListChange(data: ReporteIncidente[]){
    this._list.set(data);
  }

  setMessageChange(msg: string){
    this._message.set(msg);
  }
}
