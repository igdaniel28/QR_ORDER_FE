import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../../environments/environment';

export interface SelectableProduct {
  id: number;
  name: string;
  categoryName: string;
  price: number;
  imageUrl: string;
  selected: boolean;
}

@Component({
  selector: 'app-add-products-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './add-products-modal.component.html',
  styleUrl: './add-products-modal.component.css'
})
export class AddProductsModalComponent implements OnInit {
  private http = inject(HttpClient);
  
  availableProducts: SelectableProduct[] = [];
  filteredProducts: SelectableProduct[] = [];
  isLoading = true;
  searchKeyword = '';

  constructor(
    public dialogRef: MatDialogRef<AddProductsModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { existingProductIds: number[] }
  ) {}

  ngOnInit() {
    this.loadAvailableProducts();
  }

  loadAvailableProducts() {
    this.isLoading = true;
    const url = `${environment.apiUrl}/api/products?page=0&size=500`;
    
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const rawProducts: any[] = res.data?.items || res.data || [];
        
        // Lọc ra các món chưa có trong danh sách hiện tại của khuyến mãi
        this.availableProducts = rawProducts
          .filter(p => !this.data.existingProductIds.includes(p.id))
          .map(p => ({
            id: p.id,
            name: p.name,
            categoryName: p.categoryName || 'Khác',
            price: p.price,
            imageUrl: p.imageUrl,
            selected: false
          }));
          
        this.filteredProducts = [...this.availableProducts];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách món:', err);
        this.isLoading = false;
      }
    });
  }

  onSearchInput(event: any) {
    this.searchKeyword = event.target.value.toLowerCase().trim();
    if (!this.searchKeyword) {
      this.filteredProducts = [...this.availableProducts];
      return;
    }
    this.filteredProducts = this.availableProducts.filter(p => 
      p.name.toLowerCase().includes(this.searchKeyword) ||
      p.categoryName.toLowerCase().includes(this.searchKeyword)
    );
  }

  toggleSelection(product: SelectableProduct) {
    product.selected = !product.selected;
  }

  get selectedCount(): number {
    return this.availableProducts.filter(p => p.selected).length;
  }

  confirmSelection() {
    const selectedIds = this.availableProducts.filter(p => p.selected).map(p => p.id);
    this.dialogRef.close({ selectedIds });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  }
}
