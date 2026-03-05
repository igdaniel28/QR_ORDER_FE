import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CartService, CartItem } from '../services/cart.service';

@Component({
    selector: 'app-customer-cart',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule, RouterModule],
    templateUrl: './customer-cart.component.html',
    styleUrl: './customer-cart.component.css'
})
export class CustomerCartComponent implements OnInit {

    private cartService = inject(CartService);
    cartItems: CartItem[] = [];

    ngOnInit(): void {
        this.cartService.cartItems$.subscribe(items => {
            this.cartItems = items;
        });
    }

    formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
    }

    get totalAmount(): number {
        return this.cartItems.reduce((acc, item) => {
            const priceToUse = item.salePrice ? item.salePrice : item.price;
            return acc + (priceToUse * item.quantity);
        }, 0);
    }

    decreaseQuantity(item: CartItem) {
        this.cartService.decreaseQuantity(item.id);
    }

    increaseQuantity(item: CartItem) {
        this.cartService.increaseQuantity(item.id);
    }

    removeItem(item: CartItem) {
        this.cartService.removeItem(item.id);
    }

    // Cập nhật note khi người dùng rời khỏi ô input (blur) hoặc gõ phím xuống
    updateNote(item: CartItem, event: any) {
        const newNote = event.target.value;
        this.cartService.updateNote(item.id, newNote);
    }
}
