import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminSnackbarComponent } from '../../admin/components/admin-snackbar/admin-snackbar.component';
import { AddTableModalComponent } from './add-table-modal/add-table-modal.component';
import { QrCodeModalComponent } from './qr-code-modal/qr-code-modal.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatSnackBarModule, MatDialogModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css'
})
export class TableComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  tables: any[] = [];

  ngOnInit() {
    this.loadTables();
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
          panelClass: ['custom-success-snackbar']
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
          panelClass: ['custom-error-snackbar']
        });
        console.error('Error adding table:', err);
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
