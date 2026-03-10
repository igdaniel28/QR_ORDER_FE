import { Component, inject, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CategoryFilterComponent } from '../components/category-filter/category-filter.component';
import { BestsellerProductsComponent } from '../components/bestseller-products/bestseller-products.component';
import { CustomerProductListComponent } from '../components/customer-product-list/customer-product-list.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';
import { OrderService } from '../services/order.service';
import { CartService } from '../services/cart.service';
import { PromotionService, Promotion } from '../services/promotion.service';

@Component({
    selector: 'app-customer-dashboard',
    standalone: true,
    imports: [CommonModule, CategoryFilterComponent, BestsellerProductsComponent, CustomerProductListComponent, MatIconModule],
    templateUrl: './customer-dashboard.component.html',
    styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent implements OnInit {
    private http = inject(HttpClient);
    private orderService = inject(OrderService);
    private cartService = inject(CartService);
    private promotionService = inject(PromotionService);
    private platformId = inject(PLATFORM_ID);

    searchResults: any[] | null = null;
    selectedCategoryId: number | null = null;
    isSearching = false;
    currentKeyword = '';
    currentPromotion: Promotion | null = null;

    ngOnInit(): void {
        // Guard: chỉ chạy trên Browser, tránh crash khi SSR
        if (!isPlatformBrowser(this.platformId)) return;

        // Luôn luôn load Promotion bất kể trạng thái bàn
        this.fetchPromotion();

        const tableIdStr = sessionStorage.getItem('tableId');
        if (!tableIdStr) return;

        // Nếu đã có order_id (đã đặt đơn rồi) hoặc giỏ hàng đang có món → không sync lại
        const existingOrderId = localStorage.getItem('order_id');
        const currentCart = this.cartService.getCartItems();
        if (existingOrderId || currentCart.length > 0) return;

        const tableId = parseInt(tableIdStr, 10);

        this.orderService.getActiveOrder(tableId).subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    // 🟢 200 OK: Bàn đang có đơn UNPAID -> đồng bộ vào giỏ hàng
                    this.cartService.syncCartFromApi(res.data.items);
                    localStorage.setItem('order_id', res.data.id.toString());
                }
            },
            error: (err: any) => {
                if (err.status === 404) {
                    // 🔴 404: Bàn trống → không làm gì, giỏ hàng giữ nguyên
                    localStorage.removeItem('order_id');
                } else {
                    console.error('Lỗi check trạng thái bàn:', err);
                }
            }
        });
    }

    fetchPromotion() {
        this.promotionService.getPromotions().subscribe({
            next: (res) => {
                if (res.status === 200 && res.data && res.data.content && res.data.content.length > 0) {
                    // Lấy promotion đầu tiên
                    this.currentPromotion = res.data.content[0];
                }
            },
            error: (err) => console.error('Lỗi lấy Promotion:', err)
        });
    }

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

    onInputChange(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.currentKeyword = value;
        if (!this.currentKeyword.trim()) {
            this.clearSearch();
        }
    }

    clearBtnClick() {
        this.currentKeyword = '';
        this.clearSearch();
    }

    clearSearch() {
        this.isSearching = false;
        this.searchResults = null;
        this.selectedCategoryId = null; // Đảm bảo danh mục trở về "Tất cả"
        // Trì hoãn một chút xíu để DOM render lại các khối Danh mục / BestSeller rồi cuộn lên đầu
        setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 10);
    }
}
