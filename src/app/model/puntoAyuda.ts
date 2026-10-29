import { ZonaRiesgo } from './zonaRiesgo';

export class TipoPuntoAyuda {
  idTipoPuntoAyuda: number;
  codigo: string;
  nombre: string;
  descripcion: string;
}

export class PuntoAyuda {
  idPuntoAyuda: number;
  nombre: string;
  tipoPuntoAyuda: TipoPuntoAyuda;
  direccion: string;
  capacidad: number;
  zonaRiesgo: ZonaRiesgo;
}

