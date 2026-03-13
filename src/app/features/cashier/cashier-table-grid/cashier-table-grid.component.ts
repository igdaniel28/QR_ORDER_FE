import { Component, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Subject, Subscription, interval } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { CashierPaymentModalComponent } from '../cashier-payment-modal/cashier-payment-modal.component';
import { WebsocketService } from '../../../core/services/websocket.service';

export interface Table {
    id: number;
    name: string;
    status: string; // 'AVAILABLE' | 'OCCUPIED' | 'RESERVED'
}

@Component({
    selector: 'app-cashier-table-grid',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule],
    templateUrl: './cashier-table-grid.component.html',
    styleUrl: './cashier-table-grid.component.css'
})
export class CashierTableGridComponent implements OnInit, OnDestroy {
    private http = inject(HttpClient);
    private dialog = inject(MatDialog);
    private platformId = inject(PLATFORM_ID);
    private wsService = inject(WebsocketService);
    tables: Table[] = [];
    isLoading = true;
    private pollingSub?: Subscription;
    private wsSub?: Subscription;

    // Subject để debounce tất cả trigger reload vào 1 luồng duy nhất
    private reloadTrigger = new Subject<void>();

    ngOnInit() {
        this.loadTables();

        if (isPlatformBrowser(this.platformId)) {
            // Gộp tất cả tín hiệu vào debounceTime 500ms:
            // → Tránh trường hợp 1 event WebSocket kéo theo hàng loạt API call đồng thời
            this.reloadTrigger.pipe(
                debounceTime(500)
            ).subscribe(() => {
                this.loadTables(true);
            });

            // Polling backup mỗi 5 giây: đảm bảo luôn đồng bộ kể cả khi WebSocket miss
            this.pollingSub = interval(5000).subscribe(() => {
                this.reloadTrigger.next();
            });

            // WebSocket: khi khách đặt món → kick ngay lập tức (không cần đợi 5 giây)
            this.wsSub = this.wsService.orderUpdates$.subscribe(() => {
                console.log('[Cashier] Nhận thông báo đơn hàng mới qua WebSocket, reload bàn...');
                this.reloadTrigger.next();
            });
        }
    }

    loadTables(isPolling = false) {
        if (!isPolling) this.isLoading = true;

        // Fetch tối đa 100 bàn một lúc cho trang cashier
        this.http.get<any>(`${environment.apiUrl}/api/tables?page=0&size=100`).subscribe({
            next: (res) => {
                if (res?.data?.items) {
                    this.tables = res.data.items;
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading tables:', err);
                this.isLoading = false;
            }
        });
    }

    onTableClick(table: Table) {
        if (table.status === 'AVAILABLE') {
            return;
        }

        // Mở Modal thanh toán
        const dialogRef = this.dialog.open(CashierPaymentModalComponent, {
            width: '500px',
            data: { tableId: table.id, tableName: table.name },
            disableClose: true
        });

        // Lắng nghe khi Modal đóng. Nếu kết quả trả về = true thì reload danh sách bàn luôn
        dialogRef.afterClosed().subscribe((isPaidSuccess: boolean) => {
            if (isPaidSuccess) {
                this.loadTables();
            }
        });
    }

    ngOnDestroy() {
        this.reloadTrigger.complete();
        if (this.pollingSub) {
            this.pollingSub.unsubscribe();
        }
        if (this.wsSub) {
            this.wsSub.unsubscribe();
        }
    }
}
