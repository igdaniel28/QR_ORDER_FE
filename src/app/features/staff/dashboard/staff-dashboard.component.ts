import { Component, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Subscription, Subject, interval } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { WebsocketService } from '../../../core/services/websocket.service';
import { StaffOrderModalComponent } from '../components/staff-order-modal/staff-order-modal.component';

export interface Table {
    id: number;
    name: string;
    status: string; // 'AVAILABLE' | 'OCCUPIED' | 'RESERVED'
}

type TabType = 'ALL' | 'OCCUPIED' | 'AVAILABLE';

@Component({
    selector: 'app-staff-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule],
    templateUrl: './staff-dashboard.component.html',
    styleUrl: './staff-dashboard.component.css'
})
export class StaffDashboardComponent implements OnInit, OnDestroy {
    private http = inject(HttpClient);
    private dialog = inject(MatDialog);
    private platformId = inject(PLATFORM_ID);
    private wsService = inject(WebsocketService);
    
    tables: Table[] = [];
    occupiedTables: Table[] = [];
    emptyTables: Table[] = [];
    
    selectedTab: TabType = 'ALL';
    isLoading = true;

    private reloadTrigger = new Subject<void>();
    private pollingSub?: Subscription;
    private wsSub?: Subscription;

    ngOnInit() {
        this.loadTables();

        if (isPlatformBrowser(this.platformId)) {
            this.reloadTrigger.pipe(
                debounceTime(500)
            ).subscribe(() => {
                this.loadTables(true);
            });

            this.pollingSub = interval(5000).subscribe(() => {
                this.reloadTrigger.next();
            });

            this.wsSub = this.wsService.orderUpdates$.subscribe(() => {
                this.reloadTrigger.next();
            });
        }
    }

    loadTables(isPolling = false) {
        if (!isPolling) this.isLoading = true;
        this.http.get<any>(`${environment.apiUrl}/api/tables`).subscribe({
            next: (res) => {
                if (res?.data) {
                    this.tables = res.data;
                    this.occupiedTables = this.tables.filter(t => t.status === 'OCCUPIED');
                    this.emptyTables = this.tables.filter(t => t.status === 'AVAILABLE');
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading tables:', err);
                this.isLoading = false;
            }
        });
    }

    selectTab(tab: TabType) {
        this.selectedTab = tab;
    }

    get displayedTables(): Table[] {
        if (this.selectedTab === 'OCCUPIED') return this.occupiedTables;
        if (this.selectedTab === 'AVAILABLE') return this.emptyTables;
        return this.tables;
    }

    viewOrderDetails(tableId: number, tableName: string) {
        this.dialog.open(StaffOrderModalComponent, {
            width: '600px',
            data: { tableId, tableName },
            autoFocus: false
        });
    }

    ngOnDestroy() {
        this.reloadTrigger.complete();
        if (this.pollingSub) this.pollingSub.unsubscribe();
        if (this.wsSub) this.wsSub.unsubscribe();
    }
}
