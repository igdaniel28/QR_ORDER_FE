import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface OrderItem {
    id: number;
    productName: string;
    quantity: number;
    price: number;
    amount: number;
    note: string | null;
}

export interface ActiveOrderResponse {
    status: number;
    message: string;
    data: {
        id: number;
        tableName: string;
        status: string;
        totalPrice: number;
        items: OrderItem[];
    } | null;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    getActiveOrder(tableId: number): Observable<ActiveOrderResponse> {
        return this.http.get<ActiveOrderResponse>(`${this.apiUrl}/api/orders/table/${tableId}/active`);
    }
}
