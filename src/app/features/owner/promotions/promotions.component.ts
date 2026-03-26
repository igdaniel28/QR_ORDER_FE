import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Promotion, PromotionService } from '../../../core/services/promotion.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { PromotionProductsModalComponent } from './promotion-products-modal/promotion-products-modal.component';
import { AdminSnackbarComponent } from '../../admin/components/admin-snackbar/admin-snackbar.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AddPromotionModalComponent } from './add-promotion-modal/add-promotion-modal.component';

@Component({
  selector: 'app-promotions',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule],
  templateUrl: './promotions.component.html',
  styleUrl: './promotions.component.css'
})
export class PromotionsComponent implements OnInit {
  private promotionService = inject(PromotionService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  promotions: Promotion[] = [];
  allPromotions: Promotion[] = [];
  isLoading = true;
  searchKeyword = '';

  // Pagination
  currentPage = 0;
  pageSize = 12;
  totalElements = 0;
  totalPages = 0;

  ngOnInit() {
    this.loadPromotions();
  }

  loadPromotions(pageIndex: number = 0) {
    this.isLoading = true;
    this.promotionService.getAllPromotions(undefined, pageIndex, this.pageSize).subscribe({
      next: (res) => {
        if (res && res.data) {
           this.allPromotions = res.data.content;
           this.promotions = res.data.content;
           this.currentPage = res.data.number;
           this.totalPages = res.data.totalPages;
           this.totalElements = res.data.totalElements;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading promotions', err);
        this.isLoading = false;
        this.showSnackbar('Lỗi kết nối máy chủ', 'error');
      }
    });
  }

  onSearch(event: any) {
    this.searchKeyword = event.target.value.toLowerCase().trim();
    if (!this.searchKeyword) {
      this.promotions = [...this.allPromotions];
      return;
    }
    this.promotions = this.allPromotions.filter(p =>
      p.name.toLowerCase().includes(this.searchKeyword) ||
      (p.description && p.description.toLowerCase().includes(this.searchKeyword))
    );
  }

  openAddModal() {
    const dialogRef = this.dialog.open(AddPromotionModalComponent, {
      width: '640px',
      maxWidth: '95vw',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadPromotions();
        this.showSnackbar('Tạo khuyến mãi mới thành công!', 'success');
      }
    });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.loadPromotions(page);
    }
  }

  // Chuyển đổi trạng thái Bật/Tắt
  toggleStatus(promo: Promotion) {
    const action = promo.active ? 'tắt' : 'bật';
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xác nhận trạng thái',
        message: `Bạn có chắc chắn muốn ${action} khuyến mãi "${promo.name}" không?`,
        confirmText: 'Xác nhận',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.promotionService.toggleActiveStatus(promo.id).subscribe({
          next: () => {
            promo.active = !promo.active;
            this.showSnackbar(`Đã ${action} khuyến mãi thành công!`, 'success');
          },
          error: () => this.showSnackbar('Lỗi hệ thống', 'error')
        });
      }
    });
  }

  // Xem chi tiết danh sách món ăn
  viewProducts(promo: Promotion) {
    this.dialog.open(PromotionProductsModalComponent, {
      width: '900px',
      maxWidth: '95vw',
      panelClass: 'custom-dialog-container',
      data: { promotion: promo }
    });
  }

  getPromoStatus(promo: Promotion): { label: string, class: string } {
    if (!promo.active) return { label: 'Đã vô hiệu hóa', class: 'disabled' };
    const now = new Date();
    const start = new Date(promo.startDate);
    const end = new Date(promo.endDate);
    
    if (now < start) return { label: 'Sắp diễn ra', class: 'upcoming' };
    if (now > end) return { label: 'Đã kết thúc', class: 'expired' };
    return { label: 'Đang diễn ra', class: 'active' };
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${mins} - ${day}/${month}/${year}`;
  }

  formatDiscount(promo: Promotion): string {
    if (promo.discountType === 'PERCENTAGE') {
      return `Giảm ${promo.discountValue}%`;
    }
    const val = new Intl.NumberFormat('vi-VN').format(promo.discountValue);
    return `Giảm ${val}đ`;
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
}
