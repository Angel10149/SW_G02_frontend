import { ZonaRiesgo } from './zona-riesgo';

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
}