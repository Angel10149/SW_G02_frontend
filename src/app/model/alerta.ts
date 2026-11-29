import { LecturaMonitoreo } from './lecturaMonitoreo';
import { ReporteIncidente } from './reporteIncidente';
import { TipoRiesgo } from './tipoRiesgo';
import { Usuario } from './usuario';
import { ZonaRiesgo } from './zonaRiesgo';

export class Nivel {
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
  // Reporte ciudadano que originó la alerta (opcional)
  reporteOrigen?: ReporteIncidente | null;
  // Lectura de monitoreo que superó el umbral (opcional)
  lecturaOrigen?: LecturaMonitoreo | null;
}
