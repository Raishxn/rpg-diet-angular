import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take, filter, switchMap } from 'rxjs/operators';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.initialized$.pipe(
    filter(isInitialized => isInitialized),
    switchMap(() => authService.session$),
    take(1),
    map(session => {
      if (session.user) {
        return true;
      }
      return router.createUrlTree(['/login']);
    })
  );
};
