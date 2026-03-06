import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterOutlet, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { CustomerFooterComponent } from '../../features/customer/components/customer-footer/customer-footer.component';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-customer-layout',
    standalone: true,
    imports: [RouterOutlet, CustomerFooterComponent],
    templateUrl: './customer-layout.component.html',
    styleUrl: './customer-layout.component.css'
})
export class CustomerLayoutComponent implements OnInit {
    tableName: string = 'Đang tải...';

    private route = inject(ActivatedRoute);
    private http = inject(HttpClient);
    private platformId = inject(PLATFORM_ID);

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            let tableId = params['tableId'];

            // Nếu URL mở không có tableId (ví dụ bấm về Home /), lấy lại từ Session
            if (!tableId) {
                if (isPlatformBrowser(this.platformId)) {
                    tableId = sessionStorage.getItem('tableId');
                }
            } else {
                // Nếu URL có tableId (vừa quét mã QR xong), lưu lại session để giữ
                if (isPlatformBrowser(this.platformId)) {
                    sessionStorage.setItem('tableId', tableId);
                }
            }

            if (tableId) {
                const url = `${environment.apiUrl}/api/tables/${tableId}`;
                this.http.get<any>(url).subscribe({
                    next: (res) => {
                        if (res && res.data && res.data.name) {
                            this.tableName = `Bàn: ${res.data.name}`;
                        } else {
                            this.tableName = 'Bàn không rõ';
                        }
                    },
                    error: (err) => {
                        console.error('Lỗi lấy thông tin bàn:', err);
                        this.tableName = 'Bàn không rõ';
                    }
                });
            } else {
                this.tableName = 'Khách viếng thăm';
            }
        });
    }
}
