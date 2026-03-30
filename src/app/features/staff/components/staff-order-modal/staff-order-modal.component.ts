import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-staff-order-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule, MatButtonModule],
  templateUrl: './staff-order-modal.component.html',
  styleUrls: ['./staff-order-modal.component.css']
})
export class StaffOrderModalComponent implements OnInit {
  isLoading = true;
  orderItems: any[] = [];
  totalPrice = 0;
  orderId: number | null = null;
  errorMessage = '';

  constructor(
    public dialogRef: MatDialogRef<StaffOrderModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { tableId: number; tableName: string },
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.fetchActiveOrder();
  }

  fetchActiveOrder() {
    this.http.get<any>(`${environment.apiUrl}/api/orders/table/${this.data.tableId}/active`).subscribe({
      next: (res) => {
        if (res?.data) {
          this.orderId = res.data.id;
          this.totalPrice = res.data.totalPrice;
          this.orderItems = res.data.items || [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Không lấy được đơn hàng:', err);
        this.isLoading = false;
        this.errorMessage = 'Không tìm thấy đơn hàng nào cho bàn này.';
      }
    });
  }

  formatPrice(price: number): string {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
  }

  closeModal() {
    this.dialogRef.close();
  }
}
