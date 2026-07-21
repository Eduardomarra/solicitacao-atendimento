import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredRoles = route.data['roles'] as string[];
  const user = authService.getCurrentUser();


  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  if (requiredRoles.includes(user.role)) {
    return true;
  }

  if (user.role === 'ADMIN') {
    router.navigate(['/admin']);
  } else if (user.role === 'ANALYST') {
    router.navigate(['/analyst']);
  } else {
    router.navigate(['/client']);
  }
  return false;
};
