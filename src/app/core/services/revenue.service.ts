import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface RevenueResponse {
    period: string;
    revenue: number;
    orderCount: number;
}

interface ApiWrapper {
    status: number;
    message: string;
    data: RevenueResponse;
}

@Injectable({ providedIn: 'root' })
export class RevenueService {
    private http = inject(HttpClient);
    private base = `${environment.apiUrl}/api/revenue`;

    /** Lấy doanh thu 1 ngày cụ thể */
    getByDay(date: string): Observable<RevenueResponse> {
        return this.http.get<ApiWrapper>(`${this.base}/daily?date=${date}`)
            .pipe(
                map(r => r?.data || { period: date, revenue: 0, orderCount: 0 }),
                catchError(() => of({ period: date, revenue: 0, orderCount: 0 }))
            );
    }

    /** Lấy doanh thu 1 tháng cụ thể */
    getByMonth(year: number, month: number): Observable<RevenueResponse> {
        const periodStr = `${year}-${String(month).padStart(2, '0')}`;
        return this.http.get<ApiWrapper>(`${this.base}/monthly?year=${year}&month=${month}`)
            .pipe(
                map(r => r?.data || { period: periodStr, revenue: 0, orderCount: 0 }),
                catchError(() => of({ period: periodStr, revenue: 0, orderCount: 0 }))
            );
    }

    /** Lấy doanh thu 1 năm cụ thể */
    getByYear(year: number): Observable<RevenueResponse> {
        return this.http.get<ApiWrapper>(`${this.base}/yearly?year=${year}`)
            .pipe(
                map(r => r?.data || { period: String(year), revenue: 0, orderCount: 0 }),
                catchError(() => of({ period: String(year), revenue: 0, orderCount: 0 }))
            );
    }

    /** Lấy doanh thu 7 ngày kết thúc vào 1 ngày cụ thể */
    getLast7DaysFrom(endDateStr: string): Observable<RevenueResponse[]> {
        const dates: string[] = [];
        const endDate = new Date(endDateStr);
        for (let i = 6; i >= 0; i--) {
            const d = new Date(endDateStr);
            d.setDate(endDate.getDate() - i);
            dates.push(this.formatDate(d));
        }
        return forkJoin(dates.map(date => this.getByDay(date)));
    }

    /** Lấy doanh thu 12 tháng của năm cụ thể */
    getMonthsOfYear(year: number): Observable<RevenueResponse[]> {
        const reqs = Array.from({ length: 12 }, (_, i) =>
            this.getByMonth(year, i + 1)
        );
        return forkJoin(reqs);
    }

    /** Lấy doanh thu 5 năm kết thúc tại năm cụ thể */
    getLast5YearsFrom(endYear: number): Observable<RevenueResponse[]> {
        const reqs = Array.from({ length: 5 }, (_, i) =>
            this.getByYear(endYear - 4 + i)
        );
        return forkJoin(reqs);
    }

    private formatDate(d: Date): string {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }
}
