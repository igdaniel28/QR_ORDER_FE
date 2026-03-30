import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

interface LoginResponse {
    accessToken: string;
    [key: string]: any;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private tokenKey = 'auth_token';
    private roleKey = 'user_role';
    private nameKey = 'user_full_name';
    private tokenExpiryKey = 'auth_token_expiry';
    private readonly TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 1 ngày = 24 giờ
    private apiUrl = `${environment.apiUrl}/api`;

    login(userName: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { userName, password }).pipe(
            tap(response => {
                console.log('[DEBUG] Login response từ backend:', response); // DEBUG
                this.setToken(response.accessToken);
                // Cố gắng tự động lấy role từ Backend trả về, nếu không có fallback về OWNER
                const userRole = response['role'] || (response['roles'] && response['roles'][0]) || 'OWNER';
                console.log('[DEBUG] Role sau khi xử lý:', userRole); // DEBUG
                this.setRole(userRole.toUpperCase()); // Đảm bảo luôn viết hoa như OWNER, CASHIER
                
                // Lưu fullName từ API
                const fullName = response['fullName'] || response['username'] || 'Nhân Viên';
                this.setFullName(fullName);
            })
        );
    }

    getToken(): string | null {
        if (typeof localStorage === 'undefined') return null;
        const token = localStorage.getItem(this.tokenKey);
        const expiry = localStorage.getItem(this.tokenExpiryKey);
        if (token && expiry) {
            const expiryTime = parseInt(expiry, 10);
            if (Date.now() > expiryTime) {
                // Token đã quá hạn 24 giờ, tự động xóa
                console.warn('[Auth] Token hết hạn, tự động đăng xuất.');
                this.clearLocalData();
                if (typeof window !== 'undefined') {
                    window.location.reload(); // Hoặc điều hướng về trang login nếu cần thiết
                }
                return null;
            }
        }
        return token;
    }

    setToken(token: string): void {
        localStorage.setItem(this.tokenKey, token);
        // Lưu thời điểm hết hạn = hiện tại + 1 ngày
        const expiry = Date.now() + this.TOKEN_TTL_MS;
        localStorage.setItem(this.tokenExpiryKey, String(expiry));
    }

    getRole(): string | null {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(this.roleKey);
    }

    setRole(role: string): void {
        localStorage.setItem(this.roleKey, role);
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    getFullName(): string {
        if (typeof localStorage === 'undefined') return '';
        return localStorage.getItem(this.nameKey) || 'Nhân Viên';
    }

    setFullName(name: string): void {
        localStorage.setItem(this.nameKey, name);
    }

    hasRole(role: string): boolean {
        return this.getRole() === role;
    }

    logout(): void {
        const token = this.getToken();
        if (token) {
            this.http.post(`${this.apiUrl}/auth/logout`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }).subscribe({
                next: () => {
                    console.log('[Auth] Đã gọi API logout thành công');
                    this.clearLocalData();
                },
                error: (err) => {
                    console.error('[Auth] Lỗi khi gọi API logout', err);
                    this.clearLocalData();
                }
            });
        } else {
            this.clearLocalData();
        }
    }

    private clearLocalData() {
        if (typeof window !== 'undefined' && localStorage) {
            localStorage.removeItem(this.tokenKey);
            localStorage.removeItem(this.roleKey);
            localStorage.removeItem(this.tokenExpiryKey);
            localStorage.removeItem(this.nameKey);
        }
    }
}
