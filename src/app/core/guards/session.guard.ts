import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/user.model';
import { Session } from '../services/session';

export const requireSession: CanActivateFn = async (_route, state) => {
  const router = inject(Router);
  const user = await inject(Session).load();
  return user ? true : router.createUrlTree(['/admin/connexion'], { queryParams: { retour: state.url } });
};

export const requireRole =
  (...roles: Role[]): CanActivateFn =>
  () =>
    inject(Session).hasRole(...roles) || inject(Router).createUrlTree(['/admin']);
