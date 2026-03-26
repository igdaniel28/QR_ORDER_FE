import {
    Component, OnInit, OnDestroy, AfterViewInit,
    ViewChild, ElementRef, inject, PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { RevenueService, RevenueResponse } from '../../../core/services/revenue.service';

type ViewMode = 'day' | 'month' | 'year';

@Component({
    selector: 'app-owner-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './owner-dashboard.component.html',
    styleUrl: './owner-dashboard.component.css'
})
export class OwnerDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
    @ViewChild('revenueChart') chartRef!: ElementRef<HTMLCanvasElement>;

    private revenueService = inject(RevenueService);
    private platformId = inject(PLATFORM_ID);
    private http = inject(HttpClient);
    private chartInstance: any = null;

    currentMode: ViewMode = 'day';
    totalRevenue: number = 0;
    totalOrders: number = 0;
    isLoading = false;

    recentOrders: any[] = [];
    isOrdersLoading = false;

    labels: string[] = [];
    dataPoints: number[] = [];

    today = new Date();
    currentYear = this.today.getFullYear();
    currentMonth = this.today.getMonth() + 1;

    // Các biến lưu thời gian do user chọn
    selectedDate: string = this.formatDate(new Date());
    selectedMonth: string = `${this.currentYear}-${String(this.currentMonth).padStart(2, '0')}`;
    selectedYear: number = this.currentYear;

    ngOnInit(): void {
        this.loadRecentOrders();
    }

    ngAfterViewInit(): void {
        if (isPlatformBrowser(this.platformId)) {
            this.loadData();
        }
    }

    ngOnDestroy(): void {
        this.chartInstance?.destroy();
    }

    setMode(mode: ViewMode): void {
        if (this.currentMode === mode) return;
        this.currentMode = mode;
        this.loadData();
    }

    // Các hàm bắt sự kiện input thay đổi
    onDateChange(event: Event): void {
        const val = (event.target as HTMLInputElement).value;
        if (val) {
            this.selectedDate = val;
            this.loadData();
        }
    }

    onMonthChange(event: Event): void {
        const val = (event.target as HTMLInputElement).value; // YYYY-MM
        if (val) {
            this.selectedMonth = val;
            this.loadData();
        }
    }

    onYearChange(event: Event): void {
        const val = (event.target as HTMLInputElement).value;
        if (val) {
            this.selectedYear = parseInt(val, 10);
            this.loadData();
        }
    }

    resetToCurrent(): void {
        const today = new Date();
        if (this.currentMode === 'day') {
             this.selectedDate = this.formatDate(today);
        } else if (this.currentMode === 'month') {
             this.selectedMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
        } else if (this.currentMode === 'year') {
             this.selectedYear = today.getFullYear();
        }
        this.loadData();
    }

    private loadData(): void {
        this.isLoading = true;
        this.chartInstance?.destroy();

        if (this.currentMode === 'day') {
            this.revenueService.getLast7DaysFrom(this.selectedDate).subscribe({
                next: (list) => this.render(list, this.currentMode),
                error: () => { this.isLoading = false; }
            });
        } else if (this.currentMode === 'month') {
            const [yearStr, monthStr] = this.selectedMonth.split('-');
            this.revenueService.getMonthsOfYear(parseInt(yearStr, 10)).subscribe({
                next: (list) => this.render(list, this.currentMode),
                error: () => { this.isLoading = false; }
            });
        } else {
            this.revenueService.getLast5YearsFrom(this.selectedYear).subscribe({
                next: (list) => this.render(list, this.currentMode),
                error: () => { this.isLoading = false; }
            });
        }
    }

    private render(list: RevenueResponse[], mode: ViewMode): void {
        this.isLoading = false;
        
        // Chỉ lấy revenue của chính thời điểm được chọn (ngày chọn, tháng chọn, năm chọn) cho phần card tổng
        // Do API trả về mảng (ví dụ ngày thì trả 7 ngày) -> ta tìm phần tử ứng với selectedDate
        let currentRevenue = 0;
        let currentOrders = 0;

        if (mode === 'day') {
             const found = list.find(r => r.period === this.selectedDate);
             if (found) {
                 currentRevenue = found.revenue || 0;
                 currentOrders = found.orderCount || 0;
             }
        } else if (mode === 'month') {
             const [y, m] = this.selectedMonth.split('-');
             const periodStr = `${y}-${m}`;
             const found = list.find(r => r.period === periodStr);
             if (found) {
                 currentRevenue = found.revenue || 0;
                 currentOrders = found.orderCount || 0;
             }
        } else {
             const found = list.find(r => r.period === String(this.selectedYear));
             if (found) {
                 currentRevenue = found.revenue || 0;
                 currentOrders = found.orderCount || 0;
             }
        }

        this.totalRevenue = currentRevenue;
        this.totalOrders = currentOrders;

        this.labels = list.map(r => this.formatLabel(r.period, mode));
        this.dataPoints = list.map(r => r.revenue || 0);

        this.drawChart();
    }

    private formatLabel(period: string, mode: ViewMode): string {
        if (mode === 'day') {
            const parts = period.split('-');
            return `${parts[2]}/${parts[1]}`;
        } else if (mode === 'month') {
            return `T${parseInt(period.split('-')[1])}`;
        } else {
            return period;
        }
    }

    formatDate(d: Date): string {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    private async drawChart(): Promise<void> {
        const { Chart, registerables } = await import('chart.js');
        Chart.register(...registerables);

        const canvas = this.chartRef?.nativeElement;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const gradient = ctx.createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, 'rgba(211, 100, 30, 0.3)');
        gradient.addColorStop(1, 'rgba(211, 100, 30, 0.0)');

        this.chartInstance = new Chart(canvas, {
            type: 'line',
            data: {
                labels: this.labels,
                datasets: [{
                    label: 'Doanh thu (VND)',
                    data: this.dataPoints,
                    borderColor: '#D3641E',
                    borderWidth: 2.5,
                    pointBackgroundColor: '#D3641E',
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    backgroundColor: gradient,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => ` ${this.formatCurrency(ctx.parsed.y ?? 0)}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#9CA3AF', font: { size: 12 } }
                    },
                    y: {
                        grid: { color: '#F3F4F6' },
                        ticks: {
                            color: '#9CA3AF',
                            font: { size: 11 },
                            callback: (val) => this.shortCurrency(val as number)
                        }
                    }
                }
            }
        });
    }

    formatCurrency(value: number): string {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    }

    private shortCurrency(val: number): string {
        if (val >= 1_000_000) return (val / 1_000_000).toFixed(1) + 'M';
        if (val >= 1_000) return (val / 1_000).toFixed(0) + 'K';
        return val.toString();
    }

    get isCurrent(): boolean {
        const today = new Date();
        if (this.currentMode === 'day') {
            return this.selectedDate === this.formatDate(today);
        } else if (this.currentMode === 'month') {
            const m = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
            return this.selectedMonth === m;
        } else {
            return Number(this.selectedYear) === today.getFullYear();
        }
    }

    get chartTitle(): string {
        if (this.currentMode === 'day') return '7 ngày kết thúc vào ' + this.formatLabel(this.selectedDate, 'day');
        if (this.currentMode === 'month') return `Năm ${this.selectedMonth.split('-')[0]}`;
        return `5 năm kết thúc vào ${this.selectedYear}`;
    }

    private loadRecentOrders(): void {
        this.isOrdersLoading = true;
        this.http.get<any>(`${environment.apiUrl}/api/orders?status=PAID`).subscribe({
            next: (res) => {
                const orders = res.data || [];
                this.recentOrders = orders.slice(0, 10);
                this.isOrdersLoading = false;
            },
            error: (err) => {
                console.error('Lỗi tải đơn hàng gần đây:', err);
                this.isOrdersLoading = false;
            }
        });
    }
}
