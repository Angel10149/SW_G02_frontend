import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  // Solo se envía el token a nuestro backend
  const request = token && req.url.startsWith(environment.HOST)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(
    catchError(err => {
      // Token vencido o inválido: se cierra la sesión (solo si había token y no es login)
      if (err.status === 401 && token && !req.url.includes('/v1/auth/')) {
        auth.logout();
      }
      return throwError(() => err);
    })
  );
};