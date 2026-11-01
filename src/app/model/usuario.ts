export class Rol {
  idRol: number;
  codigo: string;
  nombre: string;
  descripcion: string;
}

export class Usuario {
  idUsuario: number;
  userName: string;
  password: string;
  rol: Rol;
  nombre: string;
  apellido: string;
  enabled: boolean;
}
