import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Promotion {
    id: number;
    name: string;
    description: string;
    promotionImage: string | null;
    discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
    discountValue: number;
    startDate: string; // ISO String
    endDate: string; // ISO String
    active: boolean; // Jackson serializes 'isActive' to 'active'
    validNow: boolean; // Jackson serializes 'isValidNow' to 'validNow'
}

export interface PromotionPageResponse {
    content: Promotion[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

export interface ApiWrapper<T> {
    status: number;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class PromotionService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/promotions`;

    getAllPromotions(name?: string, page: number = 0, size: number = 20): Observable<ApiWrapper<PromotionPageResponse>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        
        if (name) {
            params = params.set('name', name);
        }

        return this.http.get<ApiWrapper<PromotionPageResponse>>(this.apiUrl, { params });
    }

    getProductsByPromotion(promotionId: number): Observable<ApiWrapper<any[]>> {
        return this.http.get<ApiWrapper<any[]>>(`${environment.apiUrl}/api/products/promotion/${promotionId}`);
    }

    applyPromotionToProducts(promotionId: number, productIds: number[]): Observable<ApiWrapper<void>> {
        return this.http.post<ApiWrapper<void>>(`${environment.apiUrl}/api/products/apply-promotion/${promotionId}`, productIds);
    }

    removePromotionFromProducts(productIds: number[]): Observable<ApiWrapper<void>> {
        return this.http.post<ApiWrapper<void>>(`${environment.apiUrl}/api/products/remove-promotion`, productIds);
    }

    toggleActiveStatus(id: number): Observable<ApiWrapper<void>> {
        return this.http.patch<ApiWrapper<void>>(`${this.apiUrl}/${id}/toggle`, {});
    }

    deletePromotion(id: number): Observable<ApiWrapper<void>> {
        return this.http.delete<ApiWrapper<void>>(`${this.apiUrl}/${id}`);
    }
}
