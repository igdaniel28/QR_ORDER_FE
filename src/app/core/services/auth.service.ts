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
    private apiUrl = `${environment.apiUrl}/api`;

    login(userName: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { userName, password }).pipe(
            tap(response => {
                this.setToken(response.accessToken);
                // Cố gắng tự động lấy role từ Backend trả về, nếu không có fallback về OWNER
                const userRole = response['role'] || (response['roles'] && response['roles'][0]) || 'OWNER';
                this.setRole(userRole.toUpperCase()); // Đảm bảo luôn viết hoa như OWNER, CASHIER
            })
        );
    }

    getToken(): string | null {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(this.tokenKey);
    }

    setToken(token: string): void {
        localStorage.setItem(this.tokenKey, token);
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

    hasRole(role: string): boolean {
        return this.getRole() === role;
    }

    logout(): void {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.roleKey);
    }
}
