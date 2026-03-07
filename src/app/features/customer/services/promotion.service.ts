import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Promotion {
    id: number;
    name: string;
    description: string;
    promotionImage: string;
    discountType: string;
    discountValue: number;
    startDate: string;
    endDate: string;
    active: boolean;
}

export interface PromotionResponse {
    status: number;
    message: string;
    data: {
        content: Promotion[];
    };
}

@Injectable({
    providedIn: 'root'
})
export class PromotionService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    getPromotions(): Observable<PromotionResponse> {
        return this.http.get<PromotionResponse>(`${this.apiUrl}/api/promotions`);
    }
}
