import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    const headers: { [name: string]: string | string[] } = {
        'ngrok-skip-browser-warning': '69420'
    };

    // Khách hàng không dùng JWT Token (họ dùng tableId). 
    // Tránh việc Owner đang đăng nhập mà nhảy sang trang Khách bị dính Token Auth dẫn đến lỗi 401.
    if (token && !router.url.includes('/customer')) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const clonedReq = req.clone({
        setHeaders: headers
    });

    return next(clonedReq);
};
