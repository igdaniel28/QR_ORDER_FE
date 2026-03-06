import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { environment } from '../../../../../environments/environment';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CustomerSnackbarComponent } from '../customer-snackbar/customer-snackbar.component';

export interface BestsellerProduct {
    id: number;
    name: string;
    imageUrl: string;
    price: number;
    salePrice: number | null;
}

@Component({
    selector: 'app-bestseller-products',
    standalone: true,
    imports: [CommonModule, MatSnackBarModule],
    templateUrl: './bestseller-products.component.html',
    styleUrl: './bestseller-products.component.css'
})
export class BestsellerProductsComponent implements OnInit {
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);
    private snackBar = inject(MatSnackBar);

    products: BestsellerProduct[] = [];
    addedProducts: { [id: number]: boolean } = {}; // State theo dõi trạng thái button của từng món

    ngOnInit() {
        this.loadBestSellers();
    }

    loadBestSellers() {
        this.http.get<any>(`${environment.apiUrl}/api/products/best-sellers`).subscribe({
            next: (res) => {
                this.products = res.data || [];
            },
            error: (err) => {
                console.error('Lỗi khi tải bestseller:', err);
            }
        });
    }

    formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
    }

    addToCart(product: BestsellerProduct) {
        if (this.addedProducts[product.id]) return; // Chống spam click

        // Đổi trạng thái hiển thị Nút (v) màu xanh
        this.addedProducts[product.id] = true;

        // Thêm vào giỏ hàng thông qua Service
        this.cartService.addToCart(product);

        // Hiển thị thông báo bằng Component Snackbar thiết kế riêng
        this.snackBar.openFromComponent(CustomerSnackbarComponent, {
            data: { message: 'Thêm vào giỏ hàng thành công' },
            duration: 1000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['custom-success-snackbar', 'no-padding-snackbar'] // Thêm class phụ xoá padding default
        });

        // Tắt (v) quay về dấu (+) sau 1 giây
        setTimeout(() => {
            this.addedProducts[product.id] = false;
        }, 1000);
    }
}
