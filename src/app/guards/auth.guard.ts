import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Uso en las rutas: canActivate: [authGuard], data: { roles: ['ADMINISTRADOR'] }
export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.$isLogged()) {
    return router.createUrlTree(['/login']);
  }

  const roles = route.data['roles'] as string[] | undefined;
  if (roles && !auth.hasRole(...roles)) {
    return router.createUrlTree([auth.homeUrl()]);
  }
  return true;
};