import { Component, Input, OnChanges, SimpleChanges, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { environment } from '../../../../../environments/environment';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CustomerSnackbarComponent } from '../customer-snackbar/customer-snackbar.component';
import { WebsocketService } from '../../../../core/services/websocket.service';
import { Subscription } from 'rxjs';
import { BidiModule } from '@angular/cdk/bidi';

export interface Product {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    salePrice: number | null;
    categoryId: number;
    categoryName: string;
}

export interface ProductGroup {
    categoryId: number;
    categoryName: string;
    products: Product[];
}

@Component({
    selector: 'app-customer-product-list',
    standalone: true,
    imports: [CommonModule, MatSnackBarModule, BidiModule],
    templateUrl: './customer-product-list.component.html',
    styleUrl: './customer-product-list.component.css'
})
export class CustomerProductListComponent implements OnInit, OnChanges, OnDestroy {
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);
    private snackBar = inject(MatSnackBar);
    private websocketService = inject(WebsocketService);
    private wsSubscriptions: Subscription = new Subscription();

    @Input() categoryId: number | null = null;
    @Input() searchResults: Product[] | null = null;
    @Input() isSearching = false;

    groupedProducts: ProductGroup[] = [];
    isLoading = false;
    errorMessage: string | null = null;
    addedProducts: { [id: number]: boolean } = {}; // State tracking mảng button 


    ngOnInit() {
        // Luôn luôn gọi API khi trang Customer Dashboard được mở nếu không phải đang tìm kiếm
        if (!this.isSearching) {
            this.loadProducts();
        }

        // Lắng nghe WebSocket
        this.wsSubscriptions.add(
            this.websocketService.productUpdates$.subscribe(() => {
                if (!this.isSearching) {
                     this.loadProducts();
                }
            })
        );
        this.wsSubscriptions.add(
            this.websocketService.categoryUpdates$.subscribe(() => {
                if (!this.isSearching) {
                     this.loadProducts();
                }
            })
        );
    }

    ngOnDestroy() {
        this.wsSubscriptions.unsubscribe();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (this.isSearching) {
            // Khi đang tìm kiếm, nhận kết quả và gán thẳng vào một nhóm duy nhất tên là "Kết quả tìm kiếm"
            if (changes['searchResults'] && this.searchResults) {
                this.groupedProducts = [{
                    categoryId: -1,
                    categoryName: 'Kết quả tìm kiếm',
                    products: this.searchResults
                }];
                this.errorMessage = null;
            }
            return;
        }

        // Khi thoát khỏi chế độ tìm kiếm, trả lại danh sách món ăn ban đầu
        if (changes['isSearching'] && !this.isSearching && !changes['isSearching'].firstChange) {
            this.groupedProducts = [];
            this.loadProducts();
            return;
        }

        if (changes['categoryId']) {
            // Khi User bấm chọn bất kỳ Category nào trên thanh cuộn ngang
            if (this.categoryId === 0 || this.categoryId === null) {
                // Nếu chọn "Tất cả": chỉ load api nếu danh sách lỡ bị rỗng
                if (this.groupedProducts.length === 0) {
                    this.loadProducts();
                }
            }
            else {
                // Nếu User chọn 1 danh mục cụ thể (ví dụ Lẩu)
                if (this.groupedProducts.length > 1) {
                    // Nếu đã có sẵn danh sách tất cả món, chỉ cẩn cuộn màn hình tới chỗ đó
                    this.scrollToCategory(this.categoryId);
                } else {
                    // Nếu đang ở màn hình trống trơn thì mới gọi API bộ lọc
                    this.loadProducts();
                }
            }
        }
    }

    private scrollToCategory(categoryId: number) {
        // Cho Angular 1 ms render DOM để đảm bảo id có tồn tại
        setTimeout(() => {
            const element = document.getElementById(`category-${categoryId}`);
            if (element) {
                // Cuộn mượt tới element, trừ đi 1 khoảng trống header (ví dụ 100px)
                const y = element.getBoundingClientRect().top + window.scrollY - 100;
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        }, 100);
    }

    loadProducts() {
        this.isLoading = true;
        this.errorMessage = null;

        // Lấy Base API URL từ môi trường
        let url = `${environment.apiUrl}/api/products?page=0&size=100`;

        // Nếu không có tất cả sản phẩm mà bắt buộc filter mới
        if (this.categoryId !== null && this.categoryId !== 0 && this.groupedProducts.length <= 1) {
            url = `${environment.apiUrl}/api/products/category/${this.categoryId}`;
        }

        this.http.get<any>(url).subscribe({
            next: (res) => {
                const rawProducts: Product[] = res.data?.items || res.data || [];
                this.groupProductsByCategory(rawProducts);
                this.isLoading = false;

                // Nếu vừa vô tình gọi API load danh sách filter, xong rồi cần focus:
                if (this.categoryId !== null && this.categoryId !== 0) {
                    this.scrollToCategory(this.categoryId);
                }
            },
            error: (err) => {
                console.error('Lỗi khi tải danh sách món:', err);
                this.errorMessage = `Lỗi mạng ròi: ${err.message || 'Không thể kết nối Backend'}`;
                this.isLoading = false;
            }
        });
    }

    private groupProductsByCategory(products: Product[]) {
        const groupsMap = new Map<number, ProductGroup>();

        products.forEach(product => {
            const catId = product.categoryId;
            if (!groupsMap.has(catId)) {
                groupsMap.set(catId, {
                    categoryId: catId,
                    categoryName: product.categoryName || 'Khác',
                    products: []

                });
            }
            groupsMap.get(catId)!.products.push(product);
        });

        // Chuyển Map thành mảng Array để render ngFor
        this.groupedProducts = Array.from(groupsMap.values());
    }

    formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
    }

    addToCart(product: Product) {
        if (this.addedProducts[product.id]) return; // Block trigger nếu đang xanh

        // Đổi màu Nút
        this.addedProducts[product.id] = true;

        // Bắn action vào Service
        this.cartService.addToCart(product);

        // Hiển thị thông báo Toast với Component độc lập
        this.snackBar.openFromComponent(CustomerSnackbarComponent, {
            data: { message: 'Thêm vào giỏ hàng thành công' },
            duration: 1000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['custom-success-snackbar', 'no-padding-snackbar']
        });

        // Trả Nút về bình thường
        setTimeout(() => {
            this.addedProducts[product.id] = false;
        }, 1000);
    }
}
