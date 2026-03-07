import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule, Router } from '@angular/router';
import { CartService, CartItem } from '../services/cart.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CustomerSnackbarComponent } from '../components/customer-snackbar/customer-snackbar.component';

@Component({
    selector: 'app-customer-cart',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule, RouterModule, MatSnackBarModule],
    templateUrl: './customer-cart.component.html',
    styleUrl: './customer-cart.component.css'
})
export class CustomerCartComponent implements OnInit {

    private cartService = inject(CartService);
    private snackBar = inject(MatSnackBar);
    private http = inject(HttpClient);
    private router = inject(Router);
    cartItems: CartItem[] = [];
    isSubmitting = false;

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

        // Hiển thị thông báo Toast màu Cảnh báo khi xóa
        this.snackBar.openFromComponent(CustomerSnackbarComponent, {
            data: { message: 'Đã xóa món khỏi giỏ hàng', cssClass: 'error' },
            duration: 1500,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['custom-error-snackbar', 'no-padding-snackbar']
        });
    }

    // Cập nhật note khi người dùng rời khỏi ô input (blur) hoặc gõ phím xuống
    updateNote(item: CartItem, event: any) {
        const newNote = event.target.value;
        this.cartService.updateNote(item.id, newNote);
    }

    submitOrder() {
        if (this.cartItems.length === 0) return;

        // Lấy tableId từ sessionStorage
        const tableIdStr = sessionStorage.getItem('tableId');
        if (!tableIdStr) {
            this.snackBar.open('Không tìm thấy thông tin Bàn! Vui lòng quét lại QR mã.', 'Đóng', { duration: 3000 });
            return;
        }

        const tableId = parseInt(tableIdStr, 10);
        this.isSubmitting = true;

        // Chuẩn bị payload theo cấu trúc BE yêu cầu
        // {"tableId": 1, "items": [{"productId": 1, "quantity": 2, "note": "Ít đá"}]}
        const orderPayload = {
            tableId: tableId,
            items: this.cartItems.map(item => ({
                productId: item.id,
                quantity: item.quantity,
                note: item.note || null
            }))
        };

        const url = `${environment.apiUrl}/api/orders`;

        this.http.post(url, orderPayload).subscribe({
            next: (response: any) => {
                this.isSubmitting = false;

                // Điểm số 3: Lưu order_id vào localStorage để giữ phiên
                if (response?.data?.id) {
                    localStorage.setItem('order_id', response.data.id.toString());
                }

                // Clear giỏ hàng sau khi đặt thành công
                this.cartService.clearCart();

                // Hiện thông báo Custom xanh
                this.snackBar.openFromComponent(CustomerSnackbarComponent, {
                    data: { message: 'Đặt thành công! Bếp đang chuẩn bị món.', cssClass: 'success' },
                    duration: 3000,
                    horizontalPosition: 'right',
                    verticalPosition: 'top',
                    panelClass: ['custom-success-snackbar', 'no-padding-snackbar']
                });

                // Chuyển sang trang lịch sử đơn hàng
                this.router.navigate(['/customer/order-history']);
            },
            error: (err: any) => {
                console.error('Lỗi khi đặt hàng:', err);
                this.isSubmitting = false;
                this.snackBar.open(`Lỗi: ${err.error?.message || 'Không thể đặt đơn. Hãy thử lại!'}`, 'X', {
                    duration: 4000,
                    panelClass: ['error-snackbar']
                });
            }
        });
    }
}
