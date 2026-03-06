import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CategoryFilterComponent } from '../components/category-filter/category-filter.component';
import { BestsellerProductsComponent } from '../components/bestseller-products/bestseller-products.component';
import { CustomerProductListComponent } from '../components/customer-product-list/customer-product-list.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-customer-dashboard',
    standalone: true,
    imports: [CommonModule, CategoryFilterComponent, BestsellerProductsComponent, CustomerProductListComponent, MatIconModule],
    templateUrl: './customer-dashboard.component.html',
    styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent {
    private http = inject(HttpClient);

    searchResults: any[] | null = null;
    selectedCategoryId: number | null = null;
    isSearching = false;

    onCategoryChange(categoryId: number | null) {
        console.log('Category selected:', categoryId);
        this.selectedCategoryId = categoryId;
    }

    onSearch(keyword: string) {
        if (!keyword.trim()) {
            this.clearSearch();
            return;
        }

        this.isSearching = true;

        // Lấy Backend Domain từ file environment
        const url = `${environment.apiUrl}/api/products/search?keyword=${encodeURIComponent(keyword)}`;
        this.http.get<any>(url).subscribe({
            next: (res) => {
                console.log('Kết quả tìm kiếm:', res);
                this.searchResults = res.data?.items || res.data || res || [];
            },
            error: (err) => {
                console.error('Lỗi khi tìm kiếm:', err);
                this.searchResults = [];
            }
        });
    }

    clearSearch() {
        this.isSearching = false;
        this.searchResults = null;
    }
}
