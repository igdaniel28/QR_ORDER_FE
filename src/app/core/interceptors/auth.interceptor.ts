import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    // Khách hàng không dùng JWT Token (họ dùng tableId). 
    // Tránh việc Owner đang đăng nhập mà nhảy sang trang Khách bị dính Token Auth dẫn đến lỗi 401.
    if (token && !router.url.includes('/customer')) {
        const clonedReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(clonedReq);
    }

    return next(req);
};
