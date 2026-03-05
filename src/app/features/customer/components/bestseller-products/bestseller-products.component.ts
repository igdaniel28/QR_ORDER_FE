import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';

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
    imports: [CommonModule],
    templateUrl: './bestseller-products.component.html',
    styleUrl: './bestseller-products.component.css'
})
export class BestsellerProductsComponent implements OnInit {
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);

    products: BestsellerProduct[] = [];

    ngOnInit() {
        this.loadBestSellers();
    }

    loadBestSellers() {
        this.http.get<any>('http://localhost:8386/api/products/best-sellers').subscribe({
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
        console.log('Added to cart:', product);

        // Thêm vào giỏ hàng thông qua Service
        this.cartService.addToCart(product);
    }
}
