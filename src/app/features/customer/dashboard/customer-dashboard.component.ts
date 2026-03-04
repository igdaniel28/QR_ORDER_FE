import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-customer-dashboard',
    standalone: true,
    imports: [],
    templateUrl: './customer-dashboard.component.html',
    styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent {
    private http = inject(HttpClient);

    searchResults: any[] = [];

    onSearch(keyword: string) {
        if (!keyword.trim()) return;

        const url = `http://localhost:8386/api/products/search?keyword=${encodeURIComponent(keyword)}`;
        this.http.get<any>(url).subscribe({
            next: (res) => {
                console.log('Kết quả tìm kiếm:', res);
                this.searchResults = res.data?.items || res;
            },
            error: (err) => {
                console.error('Lỗi khi tìm kiếm:', err);
            }
        });
    }
}
