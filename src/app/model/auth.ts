export class LoginRequest {
  userName: string;
  password: string;
}

export class LoginResponse {
  token: string;
  userName: string;
  nombre: string;
  apellido: string;
  rol: string;
}

// Roles que pueden entrar al panel de gestión (el ciudadano no inicia sesión)
export const ROLES_PANEL = ['ADMINISTRADOR', 'OPERADOR_DEFENSA_CIVIL'];