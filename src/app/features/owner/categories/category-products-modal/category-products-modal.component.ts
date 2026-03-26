import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { MatIconModule } from '@angular/material/icon';

export interface Product {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
}

@Component({
  selector: 'app-category-products-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './category-products-modal.component.html',
  styleUrl: './category-products-modal.component.css'
})
export class CategoryProductsModalComponent implements OnInit {
  products: Product[] = [];
  isLoading = false;
  categoryName = '';

  constructor(
    private http: HttpClient,
    public dialogRef: MatDialogRef<CategoryProductsModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.categoryName = data?.category?.name || 'Danh mục';
  }

  ngOnInit() {
    if (this.data?.category?.id) {
      this.loadProducts(this.data.category.id);
    }
  }

  loadProducts(categoryId: number) {
    this.isLoading = true;
    this.http.get<any>(`${environment.apiUrl}/api/products/category/${categoryId}`).subscribe({
      next: (res) => {
        // Assume data format might be res.data or res
        this.products = res.data?.items || res.data || res || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Lỗi khi tải món ăn:', err);
        this.isLoading = false;
        alert(`Lỗi tải món ăn: ${err.message}`);
      }
    });
  }

  formatPrice(price: number): string {
    if (!price) return '0đ';
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
  }

  closeModal() {
    this.dialogRef.close();
  }
}
