import { ZonaRiesgo } from './zonaRiesgo';

export class Tipo {
    idTipo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
}

export class EstacionMonitoreo {
    idEstacionMonitoreo: number;
    nombre: string;
    tipo: Tipo;
    zonaRiesgo: ZonaRiesgo;
}
