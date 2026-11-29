import { Brigada } from './brigada';

export class Voluntario {
    id?: number | null;
    nombre: string;
    apellido: string;
    documento?: string | null;
    telefono: string;
    especialidad?: string;
    ubicacion?: string;
    mayorEdad?: boolean;
    brigada?: Brigada | null;
    // Proceso de postulación (lo asigna el servidor)
    estadoPostulacion?: 'POSTULADO' | 'APROBADO' | 'RECHAZADO';
    evaluadoPor?: string | null;
    fechaEvaluacion?: string | null;
    observacionEvaluacion?: string | null;
}

// Lo que ve el ciudadano al consultar su postulación
export interface SeguimientoPostulacion {
    id: number;
    estado: 'POSTULADO' | 'APROBADO' | 'RECHAZADO';
    brigada: string | null;
    zonaBrigada: string | null;
    fechaEvaluacion: string | null;
}