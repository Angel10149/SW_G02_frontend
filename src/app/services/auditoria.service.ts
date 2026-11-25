import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Auditoria } from '../model/auditoria';

@Injectable({
  providedIn: 'root',
})
export class AuditoriaService {
  private url = `${environment.HOST}/v1/auditoria`;
  private readonly http = inject(HttpClient);

  findAll() {
    return this.http.get<Auditoria[]>(this.url);
  }

  findByEntidad(entidad: string) {
    return this.http.get<Auditoria[]>(`${this.url}/entidad/${entidad}`);
  }
}
