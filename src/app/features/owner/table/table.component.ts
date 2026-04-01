import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminSnackbarComponent } from '../../admin/components/admin-snackbar/admin-snackbar.component';
import { AddTableModalComponent } from './add-table-modal/add-table-modal.component';
import { QrCodeModalComponent } from './qr-code-modal/qr-code-modal.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { environment } from '../../../../environments/environment';
import { WebsocketService } from '../../../core/services/websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatSnackBarModule, MatDialogModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css'
})
export class TableComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private websocketService = inject(WebsocketService);
  private wsSubscriptions: Subscription = new Subscription();

  tables: any[] = [];

  ngOnInit() {
    this.loadTables();

    // Lắng nghe WebSocket: reload bàn khi có đơn hàng mới (trạng thái bàn thay đổi)
    this.wsSubscriptions.add(
      this.websocketService.orderUpdates$.subscribe(() => {
        console.log('[WS] Order changed → reload bàn');
        this.loadTables();
      })
    );
  }

  ngOnDestroy() {
    this.wsSubscriptions.unsubscribe();
  }

  loadTables() {
    this.http.get(`${environment.apiUrl}/api/tables`).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.tables = res.data;
        }
      },
      error: (err) => {
        console.error('Error loading tables:', err);
      }
    });
  }

  addTable() {
    const dialogRef = this.dialog.open(AddTableModalComponent, {
      width: '450px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      // result sẽ chứa { name: '...' } nếu người dùng nhấn Lưu
      if (result && result.name) {
        this.executeAddTable(result.name);
      }
    });
  }

  private executeAddTable(tableName: string) {
    this.http.post(`${environment.apiUrl}/api/tables`, { name: tableName }).subscribe({
      next: (res: any) => {
        this.snackBar.openFromComponent(AdminSnackbarComponent, {
          data: {
            message: `Đã thêm bàn "${tableName}" thành công!`,
            cssClass: 'success'
          },
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['custom-success-snackbar', 'no-padding-snackbar']
        });
        this.loadTables(); // Reload danh sách sau khi thêm thành công
      },
      error: (err) => {
        this.snackBar.openFromComponent(AdminSnackbarComponent, {
          data: {
            message: 'Thêm bàn thất bại. Vui lòng thử lại!',
            cssClass: 'error'
          },
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['custom-error-snackbar', 'no-padding-snackbar']
        });
        console.error('Error adding table:', err);
      }
    });
  }

  editTable(table: any) {
    const dialogRef = this.dialog.open(AddTableModalComponent, {
      width: '450px',
      data: { isEdit: true, name: table.name },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.name && result.name !== table.name) {
        this.executeEditTable(table.id, result.name);
      }
    });
  }

  private executeEditTable(tableId: number, tableName: string) {
    this.http.put(`${environment.apiUrl}/api/tables/${tableId}`, { name: tableName }).subscribe({
      next: (res: any) => {
        this.snackBar.openFromComponent(AdminSnackbarComponent, {
          data: {
            message: `Đã cập nhật bàn "${tableName}" thành công!`,
            cssClass: 'success'
          },
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['custom-success-snackbar', 'no-padding-snackbar']
        });
        this.loadTables();
      },
      error: (err) => {
        this.snackBar.openFromComponent(AdminSnackbarComponent, {
          data: {
            message: 'Cập nhật bàn thất bại. Vui lòng thử lại!',
            cssClass: 'error'
          },
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['custom-error-snackbar', 'no-padding-snackbar']
        });
        console.error('Error updating table:', err);
      }
    });
  }

  deleteTable(table: any) {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xóa bàn',
        message: `Bạn có chắc chắn muốn xóa bàn "${table.name}" không?`,
        confirmText: 'Xóa',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.http.delete(`${environment.apiUrl}/api/tables/${table.id}`).subscribe({
          next: () => {
            this.snackBar.openFromComponent(AdminSnackbarComponent, {
              data: {
                message: `Đã xóa bàn "${table.name}" thành công!`,
                cssClass: 'success'
              },
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['custom-success-snackbar', 'no-padding-snackbar']
            });
            this.loadTables();
          },
          error: (err) => {
            this.snackBar.openFromComponent(AdminSnackbarComponent, {
              data: {
                message: 'Xóa bàn thất bại. Vui lòng thử lại!',
                cssClass: 'error'
              },
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['custom-error-snackbar']
            });
            console.error('Lỗi xóa bàn:', err);
          }
        });
      }
    });
  }

  // Phương thức mở Modal quét QR
  openQrModal(table: any) {
    this.dialog.open(QrCodeModalComponent, {
      width: '400px',
      data: {
        tableId: table.id,
        tableName: table.name
      },
      disableClose: false
    });
  }
}
