import { Component, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { OrderService, ActiveOrderResponse, OrderItem } from '../services/order.service';
import { Subscription, interval } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
    selector: 'app-order-history',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, MatSnackBarModule],
    templateUrl: './order-history.component.html',
    styleUrl: './order-history.component.css'
})
export class OrderHistoryComponent implements OnInit, OnDestroy {
    private orderService = inject(OrderService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);
    private platformId = inject(PLATFORM_ID);

    orderData: ActiveOrderResponse['data'] = null;
    isLoading = true;
    private pollingSub?: Subscription;

    ngOnInit(): void {
        // Guard: chỉ chạy trên Browser, tránh crash khi SSR
        if (!isPlatformBrowser(this.platformId)) return;

        const tableIdStr = sessionStorage.getItem('tableId');
        if (!tableIdStr) {
            this.snackBar.open('Không tìm thấy thông tin Bàn. Vui lòng quét lại QR mã nhé!', 'Đóng', { duration: 4000 });
            this.router.navigate(['/']);
            return;
        }

        const tableId = parseInt(tableIdStr, 10);

        // Gọi ngay lần đầu
        this.fetchActiveOrder(tableId);

        // Thiết lập Polling tự động làm mới mỗi 15 giây
        this.pollingSub = interval(15000).subscribe(() => {
            this.fetchActiveOrder(tableId, true);
        });
    }

    fetchActiveOrder(tableId: number, isPolling = false) {
        if (!isPolling) this.isLoading = true;

        this.orderService.getActiveOrder(tableId).subscribe({
            next: (res) => {
                if (res.status === 200 && res.data) {
                    this.orderData = res.data;
                } else {
                    this.orderData = null;
                }
                this.isLoading = false;
            },
            error: (err: any) => {
                this.isLoading = false;
                if (err.status === 404) {
                    // Bàn trống hoặc đã thanh toán xong → hiển thị trạng thái "chưa có đơn"
                    this.orderData = null;
                } else {
                    console.error('Lỗi lấy lịch sử:', err);
                }
            }
        });
    }

    formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
    }

    getStatusText(status: string): string {
        switch (status) {
            case 'UNPAID': return 'Chưa thanh toán';
            case 'PENDING': return 'Đang chuẩn bị';
            case 'SERVED': return 'Đã lên món';
            case 'PAID': return 'Đã hoàn thành';
            default: return status;
        }
    }

    ngOnDestroy(): void {
        if (this.pollingSub) {
            this.pollingSub.unsubscribe();
        }
    }
}
