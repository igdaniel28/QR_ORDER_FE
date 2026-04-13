import { Component, OnInit, OnDestroy, inject, PLATFORM_ID, NgZone } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { OrderService, ActiveOrderResponse, OrderItem } from '../services/order.service';
import { Subscription } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { WebsocketService } from '../../../core/services/websocket.service';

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
    private wsService = inject(WebsocketService);
    private ngZone = inject(NgZone);

    orderData: ActiveOrderResponse['data'] = null;
    isLoading = true;
    private wsSub?: Subscription;
    private pollingInterval: any;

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

        this.wsSub = this.wsService.orderUpdates$.subscribe((msg: any) => {
            this.ngZone.run(() => {
                try {
                    const data = typeof msg === 'string' ? JSON.parse(msg) : msg;
                    // Nếu phân biệt được tableId từ WebSocket thì chỉ cập nhật khi trùng bàn
                    if (data && (data.tableId !== undefined || data.table?.id !== undefined)) {
                        const wsTableId = data.tableId || data.table?.id;
                        if (wsTableId === tableId) {
                            this.fetchActiveOrder(tableId, true);
                        }
                    } else {
                        // Nếu không có tableId rõ ràng, fetch lại để đảm bảo đồng bộ
                        this.fetchActiveOrder(tableId, true);
                    }
                } catch (e) {
                    // Lỗi parse JSON, fetch lại để an toàn
                    this.fetchActiveOrder(tableId, true);
                }
            });
        });

        // Polling backup mỗi 3 giây: đảm bảo đồng bộ ngay cả khi WebSocket chậm/miss
        this.pollingInterval = setInterval(() => {
            this.ngZone.run(() => {
                this.fetchActiveOrder(tableId, true);
            });
        }, 3000);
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
                    // Nếu trước đó đang có đơn mà giờ thành 404 -> Vừa thanh toán xong
                    if (this.orderData !== null) {
                        this.snackBar.open('Đơn hàng của bàn bạn đã được thanh toán. Cảm ơn quý khách!', 'Đóng', { duration: 5000 });
                    }
                    this.orderData = null;
                    // Dừng polling khi đã thanh toán xong
                    if (this.pollingInterval) {
                        clearInterval(this.pollingInterval);
                        this.pollingInterval = null;
                    }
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
        if (this.wsSub) {
            this.wsSub.unsubscribe();
        }
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
        }
    }
}
