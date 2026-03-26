import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AddProductModalComponent } from './add-product-modal/add-product-modal.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { WebsocketService } from '../../../core/services/websocket.service';
import { Subscription } from 'rxjs';

interface Product {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    salePrice: number | null;
    categoryId: number;
    categoryName: string;
}

interface ProductGroup {
    categoryId: number;
    categoryName: string;
    products: Product[];
}

@Component({
    selector: 'app-owner-menu',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule],
    templateUrl: './menu.component.html',
    styleUrl: './menu.component.css'
})
export class MenuComponent implements OnInit, OnDestroy {
    private http = inject(HttpClient);
    private dialog = inject(MatDialog);
    private websocketService = inject(WebsocketService);
    private wsSubscriptions: Subscription = new Subscription();

    groupedProducts: ProductGroup[] = [];
    allProducts: Product[] = [];
    searchKeyword = '';
    isLoading = false;
    errorMessage: string | null = null;

    ngOnInit() {
        this.loadProducts();

        // Lắng nghe WebSocket: reload khi sản phẩm thay đổi
        this.wsSubscriptions.add(
            this.websocketService.productUpdates$.subscribe(() => {
                console.log('[WS] Product changed → reload menu');
                this.loadProducts();
            })
        );

        // Lắng nghe WebSocket: reload khi danh mục thay đổi (tên danh mục có thể thay đổi)
        this.wsSubscriptions.add(
            this.websocketService.categoryUpdates$.subscribe(() => {
                console.log('[WS] Category changed → reload menu');
                this.loadProducts();
            })
        );
    }

    ngOnDestroy() {
        this.wsSubscriptions.unsubscribe();
    }

    loadProducts() {
        this.isLoading = true;
        this.errorMessage = null;

        const url = `${environment.apiUrl}/api/products?page=0&size=100`;

        this.http.get<any>(url).subscribe({
            next: (res) => {
                const rawProducts: Product[] = res.data?.items || res.data || [];
                this.allProducts = rawProducts;
                this.groupProductsByCategory(rawProducts);
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Lỗi khi tải danh sách món:', err);
                this.errorMessage = `Lỗi tải dữ liệu: ${err.message || 'Không thể kết nối Backend'}`;
                this.isLoading = false;
            }
        });
    }

    onSearchInput(event: any) {
        this.searchKeyword = event.target.value;
        this.filterProducts();
    }

    clearSearch() {
        this.searchKeyword = '';
        this.filterProducts();
    }

    private filterProducts() {
        if (!this.searchKeyword.trim()) {
            this.groupProductsByCategory(this.allProducts);
            return;
        }
        const keyword = this.searchKeyword.toLowerCase().trim();
        const filtered = this.allProducts.filter(p =>
            p.name.toLowerCase().includes(keyword) ||
            p.categoryName.toLowerCase().includes(keyword) ||
            (p.description && p.description.toLowerCase().includes(keyword))
        );
        this.groupProductsByCategory(filtered);
    }

    addProduct() {
        const dialogRef = this.dialog.open(AddProductModalComponent, {
            width: '600px',
            maxWidth: '95vw',
            panelClass: 'custom-dialog-container',
            disableClose: true // Bắt click nút hủy mới đóng
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result && result.success) {
                // Tải lại danh sách món ăn
                this.loadProducts();
                // TODO: Có thể hiện thêm Snackbar Toast báo "Thêm thành công" ở đây
            }
        });
    }

    deleteProduct(product: Product, event: Event) {
        if (event) {
            event.stopPropagation();
        }

        const dialogRef = this.dialog.open(ConfirmModalComponent, {
            width: '400px',
            data: {
                title: 'Xóa món ăn',
                message: `Bạn có chắc chắn muốn xóa món "${product.name}" không? Hành động này không thể hoàn tác.`,
                confirmText: 'Xóa món',
                cancelText: 'Hủy'
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const url = `${environment.apiUrl}/api/products/${product.id}`;
                this.http.delete(url).subscribe({
                    next: () => {
                        this.loadProducts();
                    },
                    error: (err) => {
                        console.error('Lỗi khi xóa món:', err);
                        alert(`Lỗi khi xóa món: ${err.message || 'Vui lòng thử lại sau.'}`);
                    }
                });
            }
        });
    }

    private groupProductsByCategory(products: Product[]) {
        const groupsMap = new Map<number, ProductGroup>();

        products.forEach(product => {
            const catId = product.categoryId;
            if (!groupsMap.has(catId)) {
                groupsMap.set(catId, {
                    categoryId: catId,
                    categoryName: product.categoryName || 'Khác',
                    products: []
                });
            }
            groupsMap.get(catId)!.products.push(product);
        });

        this.groupedProducts = Array.from(groupsMap.values());
    }

    formatPrice(price: number): string {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + 'đ';
    }

    get totalProducts(): number {
        return this.groupedProducts.reduce((acc, g) => acc + g.products.length, 0);
    }
}
