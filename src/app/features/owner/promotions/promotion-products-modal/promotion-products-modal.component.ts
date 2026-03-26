import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { PromotionService, Promotion } from '../../../../core/services/promotion.service';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { AdminSnackbarComponent } from '../../../../features/admin/components/admin-snackbar/admin-snackbar.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AddProductsModalComponent } from './add-products-modal/add-products-modal.component';

@Component({
  selector: 'app-promotion-products-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './promotion-products-modal.component.html',
  styleUrl: './promotion-products-modal.component.css'
})
export class PromotionProductsModalComponent implements OnInit {
  private promotionService = inject(PromotionService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  
  promotion: Promotion;
  products: any[] = [];
  isLoading = true;

  constructor(
    public dialogRef: MatDialogRef<PromotionProductsModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { promotion: Promotion }
  ) {
    this.promotion = data.promotion;
  }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.promotionService.getProductsByPromotion(this.promotion.id).subscribe({
      next: (res) => {
        if (res && res.data) {
          this.products = res.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading products for promotion', err);
        this.isLoading = false;
        this.showSnackbar('Lỗi kết nối máy chủ', 'error');
      }
    });
  }

  // Gỡ 1 món khỏi danh sách khuyến mãi
  removeProduct(product: any) {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xác nhận gỡ món',
        message: `Bạn có chắc chắn muốn gỡ khuyến mãi khỏi món "${product.name}" không?`,
        confirmText: 'Xác nhận gỡ',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.promotionService.removePromotionFromProducts([product.id]).subscribe({
          next: () => {
             this.products = this.products.filter(p => p.id !== product.id);
             this.showSnackbar(`Đã gỡ món "${product.name}" khỏi khuyến mãi!`, 'success');
          },
          error: () => this.showSnackbar('Lỗi hệ thống khi gỡ món', 'error')
        });
      }
    });
  }

  // Mở Modal Thêm món ăn
  openAddProductsModal() {
    const currentProductIds = this.products.map(p => p.id);
    const dialogRef = this.dialog.open(AddProductsModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      panelClass: 'custom-dialog-container',
      data: { existingProductIds: currentProductIds }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result && result.selectedIds && result.selectedIds.length > 0) {
        this.isLoading = true;
        this.promotionService.applyPromotionToProducts(this.promotion.id, result.selectedIds).subscribe({
          next: () => {
            this.showSnackbar(`Đã áp dụng khuyến mãi cho ${result.selectedIds.length} món!`, 'success');
            this.loadProducts(); // Reload lại danh sách sau khi thêm
          },
          error: () => {
            this.isLoading = false;
            this.showSnackbar('Lỗi kết nối khi thêm món', 'error');
          }
        });
      }
    });
  }

  private showSnackbar(message: string, type: 'success' | 'error') {
    const isSuccess = type === 'success';
    this.snackBar.openFromComponent(AdminSnackbarComponent, {
      data: { message: message, cssClass: type },
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: isSuccess 
        ? ['custom-success-snackbar', 'no-padding-snackbar'] 
        : ['custom-error-snackbar', 'no-padding-snackbar']
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  }
}
