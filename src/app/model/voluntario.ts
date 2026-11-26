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
}