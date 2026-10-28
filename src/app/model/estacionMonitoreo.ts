import { ZonaRiesgo } from './zonaRiesgo';

export class EstacionMonitoreo {
    idEstacionMonitoreo: number;
    nombre: string;
    tipo: {
        idTipo: number;
        nombre: string;
        descripcion: string;
    };
    zonaRiesgo: ZonaRiesgo;
}