import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const expectedRole = route.data?.['role'];

    if (authService.isLoggedIn()) {
        if (!expectedRole) return true; // Nếu route không yêu cầu khai báo role
        
        // Hỗ trợ mảng roles (vd: ['CASHIER', 'OWNER'])
        if (Array.isArray(expectedRole)) {
            if (expectedRole.some(r => authService.hasRole(r))) return true;
        } else {
            if (authService.hasRole(expectedRole as string)) return true;
        }
    }

    router.navigate(['/owner/login']);
    return false;
};
