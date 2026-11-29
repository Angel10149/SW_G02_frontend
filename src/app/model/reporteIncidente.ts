import { Brigada } from './brigada';
import { PuntoAyuda } from './puntoAyuda';
import { ZonaRiesgo } from './zonaRiesgo';

export class ReporteIncidente {
    id: number;
    zona: ZonaRiesgo;
    nombreCiudadano: string;
    apellidoCiudadano: string;
    documentoCiudadano: string;
    telefonoCiudadano: string;
    descripcion: string;
    fecha: string;
    estado: string;
    // Los asigna el operador con sus propios pasos (despacho y cierre)
    brigada?: Brigada | null;
    puntoAyuda?: PuntoAyuda | null;
}
