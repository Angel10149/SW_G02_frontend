import { Usuario } from './usuario';

export interface Nivel {
  idNivel: number;
  codigo: string;
  nombre: string;
  descripcion: string;
}

export class Alerta {
  idAlerta: number;
  zonaRiesgo: ZonaRiesgo;
  tipoRiesgo: TipoRiesgo;
  usuario: Usuario;
  nivel: Nivel;
  descripcion: string;
  fechaEmision: string;
  enabled: boolean;
}
