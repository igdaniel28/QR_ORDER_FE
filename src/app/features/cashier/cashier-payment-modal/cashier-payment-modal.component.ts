import { Component, Inject, ViewChild, ElementRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import * as QRCode from 'qrcode';
import { environment } from '../../../../environments/environment';
import { CashierSnackbarComponent } from '../components/cashier-snackbar/cashier-snackbar.component';

@Component({
  selector: 'app-cashier-payment-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule, MatSnackBarModule],
  templateUrl: './cashier-payment-modal.component.html',
  styleUrl: './cashier-payment-modal.component.css'
})
export class CashierPaymentModalComponent implements OnInit {
  paymentMethod: 'CASH' | 'TRANSFER' = 'CASH';
  
  orderId: number | null = null;
  totalPrice: number = 0;
  orderItems: any[] = [];
  
  isLoadingActiveOrder = true;
  isProcessingPayment = false;
  qrUrl: string = '';

  @ViewChild('qrCanvas', { static: false }) qrCanvas!: ElementRef<HTMLCanvasElement>;

  constructor(
    public dialogRef: MatDialogRef<CashierPaymentModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { tableId: number; tableName: string },
    private http: HttpClient,
    private snackBar: MatSnackBar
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
        this.isLoadingActiveOrder = false;
      },
      error: (err) => {
        console.error('Không lấy được đơn hàng:', err);
        this.isLoadingActiveOrder = false;
        this.snackBar.open('Không tìm thấy đơn hàng nào cần thanh toán!', 'Đóng', { duration: 3000 });
        this.closeModal();
      }
    });
  }

  selectMethod(method: 'CASH' | 'TRANSFER') {
    this.paymentMethod = method;
    if (method === 'TRANSFER' && !this.qrUrl) {
      this.generatePayOSQR();
    }
  }

  confirmCashPayment() {
    this.isProcessingPayment = true;
    const url = `${environment.apiUrl}/api/payments/table/${this.data.tableId}/checkout?paymentMethod=CASH`;
    
    this.http.post(url, {}).subscribe({
      next: (res: any) => {
        this.isProcessingPayment = false;
        this.snackBar.openFromComponent(CashierSnackbarComponent, {
          data: { message: `Thanh toán Tiền mặt thành công Bàn ${this.data.tableName}!`, cssClass: 'success' },
          duration: 3000,
          horizontalPosition: 'end', verticalPosition: 'top',
          panelClass: ['cashier-custom-snackbar'] // Class wrapper nếu cần, nhưng css đã xử lý thẻ con rồi.
        });
        // Trả kết quả true để Grid reload lại danh sách bàn
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isProcessingPayment = false;
        this.snackBar.open('Thanh toán thất bại, vui lòng thử lại.', 'Đóng', { duration: 3000 });
      }
    });
  }

  generatePayOSQR() {
    if (!this.orderId) return;
    
    this.isProcessingPayment = true;
    const url = `${environment.apiUrl}/api/payments/order/${this.orderId}/generate-qr`;

    this.http.post<any>(url, {}).subscribe({
      next: (res) => {
        this.isProcessingPayment = false;
        if (res?.data) {
          this.qrUrl = res.data; // Đây là link web trang PayOS trả về
        }
      },
      error: (err) => {
        this.isProcessingPayment = false;
        this.snackBar.open('Lỗi tạo mã QR PayOS!', 'Đóng', { duration: 3000 });
      }
    });
  }

  formatPrice(price: number): string {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
  }

  closeModal() {
    this.dialogRef.close(false);
  }
}
