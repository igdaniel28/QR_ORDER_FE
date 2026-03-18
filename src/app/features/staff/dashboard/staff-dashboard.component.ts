import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { environment } from '../../../../environments/environment';

export interface Table {
    id: number;
    name: string;
    status: string; // 'AVAILABLE' | 'OCCUPIED' | 'RESERVED'
}

type TabType = 'ALL' | 'OCCUPIED' | 'AVAILABLE';

@Component({
    selector: 'app-staff-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule],
    templateUrl: './staff-dashboard.component.html',
    styleUrl: './staff-dashboard.component.css'
})
export class StaffDashboardComponent implements OnInit {
    private http = inject(HttpClient);
    
    tables: Table[] = [];
    occupiedTables: Table[] = [];
    emptyTables: Table[] = [];
    
    selectedTab: TabType = 'ALL';
    isLoading = true;

    ngOnInit() {
        this.loadTables();
    }

    loadTables() {
        this.isLoading = true;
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
}
