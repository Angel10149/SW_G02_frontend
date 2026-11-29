// Un paso del recorrido de un reporte (lo que ve el operador)
export class HistorialReporte {
  id: number;
  estado: string;
  usuario: string;
  observacion: string;
  fecha: string;
}

// Lo que ve el ciudadano al consultar su reporte: sin datos personales
export interface SeguimientoReporte {
  id: number;
  zona: string;
  distrito: string;
  fecha: string;
  estado: string;
  pasos: { estado: string; observacion: string; fecha: string }[];
  alertas: { idAlerta: number; nivel: string; codigoNivel: string; vigente: boolean; fechaEmision: string }[];
  brigada: string | null;
  puntoAyuda: { nombre: string; direccion: string } | null;
}

// Etiquetas y orden de los estados del reporte, compartidos por el panel y el portal
export const ESTADOS_REPORTE = [
  { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
  { valor: 'EN_ATENCION', etiqueta: 'En atención' },
  { valor: 'ATENDIDO', etiqueta: 'Atendido' },
  { valor: 'DESCARTADO', etiqueta: 'Descartado' },
];

export function etiquetaEstadoReporte(valor: string): string {
  return ESTADOS_REPORTE.find(e => e.valor === valor)?.etiqueta ?? valor;
}
