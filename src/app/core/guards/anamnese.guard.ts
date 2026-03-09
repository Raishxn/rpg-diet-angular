import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SupabaseService } from '../services/supabase.service';
import { from, of } from 'rxjs';
import { map, switchMap, catchError, filter, take } from 'rxjs/operators';

export const anamneseGuard = () => {
  const authService = inject(AuthService);
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  return authService.initialized$.pipe(
    filter(isInitialized => isInitialized),
    switchMap(() => authService.session$),
    take(1),
    switchMap(session => {
      if (!session.user) {
        return of(router.createUrlTree(['/login']));
      }

      return from(
        supabaseService.client
          .from('anamnese')
          .select('id')
          .eq('user_id', session.user.id)
          .single()
      ).pipe(
        map(({ data, error }) => {
          // If we got anamnese data, they can proceed
          if (data) {
            return true;
          }
          // If error (typically PGRST116: no rows found) or no data, redirect to anamnese setup
          return router.createUrlTree(['/anamnese']);
        }),
        catchError(() => {
          // On network failure or other error, redirect just in case
          return of(router.createUrlTree(['/anamnese']));
        })
      );
    })
  );
};
