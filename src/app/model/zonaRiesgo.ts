export class NivelRiesgo {
    idNivelRiesgo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
}

export class ZonaRiesgo {
    idZona: number;
    nombre: string;
    distrito: string;
    nivelRiesgo: NivelRiesgo;
    poblacionEstimada: number | null;
    latitud: number | null;
    longitud: number | null;
}
