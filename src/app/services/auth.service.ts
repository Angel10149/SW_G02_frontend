import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse, ROLES_PANEL } from '../model/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly url = `${environment.HOST}/v1/auth/login`;
  private readonly KEY = 'emergencia.sesion';
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  // Sesión actual (null si no hay login). Se recupera al recargar la página
  private readonly _session = signal<LoginResponse | null>(this.leer());

  readonly $session = this._session.asReadonly();
  readonly $isLogged = computed(() => !!this._session());

  login(req: LoginRequest) {
    return this.http.post<LoginResponse>(this.url, req).pipe(
      tap(resp => {
        this._session.set(resp);
        try { localStorage.setItem(this.KEY, JSON.stringify(resp)); } catch { }
      })
    );
  }

  logout() {
    this._session.set(null);
    try { localStorage.removeItem(this.KEY); } catch { }
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this._session()?.token ?? null;
  }

  // Atajo para mostrar u ocultar lo que es solo del administrador
  esAdmin(): boolean {
    return this.hasRole('ADMINISTRADOR');
  }

  hasRole(...roles: string[]): boolean {
    const rol = this._session()?.rol;
    return !!rol && roles.includes(rol);
  }

  // Pantalla de inicio según el rol
  homeUrl(): string {
    return this.hasRole(...ROLES_PANEL) ? '/pages/inicio' : '/ciudadano';
  }

  private leer(): LoginResponse | null {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}