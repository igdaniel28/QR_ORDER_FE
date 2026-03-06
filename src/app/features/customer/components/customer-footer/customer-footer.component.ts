import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
    selector: 'app-customer-footer',
    standalone: true,
    imports: [CommonModule, MatIconModule, RouterModule],
    templateUrl: './customer-footer.component.html',
    styleUrl: './customer-footer.component.css'
})
export class CustomerFooterComponent implements OnInit {
    private cartService = inject(CartService);
    totalItems = 0;

    ngOnInit() {
        this.cartService.cartItems$.subscribe(items => {
            // Tính tổng số lượng (quantity) của tất cả món trong giỏ
            this.totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
        });
    }
}
