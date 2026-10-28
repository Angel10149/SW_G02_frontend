export class ZonaRiesgo {
    idZona: number;
    nombre: string;
    distrito: string;
    nivelRiesgo: {
        idNivelRiesgo: number;
        nombre: string;
        descripcion: string;
    };
    poblacionEstimada: number | null;
    latitud: number | null;
    longitud: number | null;
}