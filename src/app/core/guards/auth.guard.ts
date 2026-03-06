import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const expectedRole = route.data?.['role'] as string;

    if (authService.isLoggedIn() && authService.hasRole(expectedRole)) {
        return true;
    }

    router.navigate(['/owner/login']);
    return false;
};
