import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CategoryModalComponent } from './category-modal/category-modal.component';
import { CategoryProductsModalComponent } from './category-products-modal/category-products-modal.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { WebsocketService } from '../../../core/services/websocket.service';
import { Subscription } from 'rxjs';

export interface Category {
  id: number;
  name: string;
  description: string;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private websocketService = inject(WebsocketService);
  private wsSubscriptions: Subscription = new Subscription();

  categories: Category[] = [];
  isLoading = false;

  // Pagination
  currentPage = 1;
  pageSize = 5;
  pagedCategories: Category[] = [];
  totalPages = 1;

  ngOnInit() {
    this.loadCategories();

    // Lắng nghe WebSocket: tự động reload khi có thay đổi danh mục
    this.wsSubscriptions.add(
      this.websocketService.categoryUpdates$.subscribe(() => {
        console.log('[WS] Category changed → reload danh mục');
        this.loadCategories();
      })
    );

    // Lắng nghe WebSocket: reload khi sản phẩm thay đổi (có thể ảnh hưởng tới số lượng món trong danh mục)
    this.wsSubscriptions.add(
      this.websocketService.productUpdates$.subscribe(() => {
        console.log('[WS] Product changed → reload danh mục');
        this.loadCategories();
      })
    );
  }

  ngOnDestroy() {
    this.wsSubscriptions.unsubscribe();
  }

  loadCategories() {
    this.isLoading = true;
    this.http.get<any>(`${environment.apiUrl}/api/category`).subscribe({
      next: (res) => {
        const data = res.data || res || [];
        // Optional: sort logic here if needed
        this.categories = data;
        this.updatePagination();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Lỗi khi tải danh mục', err);
        this.isLoading = false;
      }
    });
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.categories.length / this.pageSize) || 1;
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedCategories = this.categories.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
    }
    return pages;
  }

  openAddModal() {
    const dialogRef = this.dialog.open(CategoryModalComponent, {
      width: '500px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.loadCategories();
      }
    });
  }

  openProductsModal(category: Category) {
    this.dialog.open(CategoryProductsModalComponent, {
      width: '600px',
      data: { category },
      disableClose: false
    });
  }

  openEditModal(category: Category) {
    const dialogRef = this.dialog.open(CategoryModalComponent, {
      width: '500px',
      data: { category },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.loadCategories();
      }
    });
  }

  deleteCategory(category: Category) {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xóa danh mục',
        message: `Bạn có chắc chắn muốn xóa danh mục "${category.name}" không? Thao tác này có thể ảnh hưởng đến các món ăn thuộc danh mục.`,
        confirmText: 'Xóa',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.http.delete(`${environment.apiUrl}/api/category/${category.id}`).subscribe({
          next: () => this.loadCategories(),
          error: (err) => alert(`Lỗi xóa danh mục: ${err.error?.message || err.message}`)
        });
      }
    });
  }
}
