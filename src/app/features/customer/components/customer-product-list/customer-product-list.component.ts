import { Component, Input, OnChanges, SimpleChanges, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';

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
    imports: [CommonModule],
    templateUrl: './customer-product-list.component.html',
    styleUrl: './customer-product-list.component.css'
})
export class CustomerProductListComponent implements OnInit, OnChanges {
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);

    @Input() categoryId: number | null = null;

    groupedProducts: ProductGroup[] = [];
    isLoading = false;

    ngOnInit() {
        this.loadProducts();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['categoryId'] && !changes['categoryId'].firstChange) {
            // Trường hợp 1: Nếu User chọn "Tất cả"
            if (this.categoryId === 0 || this.categoryId === null) {
                this.loadProducts(); // Load lại toàn bộ từ API
            }
            // Trường hợp 2: Khi User chọn một Danh mục cụ thể
            else {
                // Nếu ta đã có sẵn toàn bộ data (tương đương lúc nãy đang ở "Tất cả")
                // Thì ta chỉ việc cuộn tới thẻ Category đó mà không load lại API
                if (this.groupedProducts.length > 1) {
                    this.scrollToCategory(this.categoryId);
                } else {
                    // Nếu đang ở 1 trang filter rời rạc thì mới gọi API bộ lọc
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

        let url = 'http://localhost:8386/api/products?page=0&size=100';

        // Nếu không có tất cả sản phẩm mà bắt buộc filter mới
        if (this.categoryId !== null && this.categoryId !== 0 && this.groupedProducts.length <= 1) {
            url = `http://localhost:8386/api/products/category/${this.categoryId}`;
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
        console.log('Thêm vào giỏ:', product);

        // Đẩy State lên BehaviorSubject trong Cart Service
        this.cartService.addToCart(product);
    }
}
