// Cart Service để quản lý logic thêm/xoá/sửa giỏ hàng
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
    id: number;
    name: string;
    description?: string;
    imageUrl: string;
    price: number;
    salePrice: number | null;
    quantity: number;
    note?: string;
    showNote?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    // Lưu trữ danh sách sản phẩm trong giỏ hàng, BehaviorSubject giúp các component khác dễ dàng lắng nghe khi có thay đổi
    private cartItems = new BehaviorSubject<CartItem[]>([]);
    cartItems$ = this.cartItems.asObservable(); // Các component subscribe qua biến này

    constructor() { }

    // Lấy toàn bộ item dùng khi cần mảng trực tiếp
    getCartItems(): CartItem[] {
        return this.cartItems.getValue();
    }

    addToCart(product: any) {
        const currentItems = this.getCartItems();

        // Kiểm tra xem món đó đã có trong giỏ hàng chưa
        const existingItem = currentItems.find(item => item.id === product.id);

        if (existingItem) {
            // Nếu có rồi thì tăng số lượng
            existingItem.quantity += 1;
            this.cartItems.next([...currentItems]);
        } else {
            // Nếu chưa có thì đưa vào list với số lượng = 1
            const newItem: CartItem = {
                id: product.id,
                name: product.name,
                description: product.description,
                imageUrl: product.imageUrl,
                price: product.price,
                salePrice: product.salePrice,
                quantity: 1,
                note: '',
                showNote: false
            };
            this.cartItems.next([...currentItems, newItem]);
        }
    }

    increaseQuantity(productId: number) {
        const currentItems = this.getCartItems();
        const item = currentItems.find(i => i.id === productId);
        if (item) {
            item.quantity += 1;
            this.cartItems.next([...currentItems]);
        }
    }

    decreaseQuantity(productId: number) {
        const currentItems = this.getCartItems();
        const item = currentItems.find(i => i.id === productId);

        // Giới hạn quantity luôn >= 1, không cho giảm khi đang là 1
        if (item && item.quantity > 1) {
            item.quantity -= 1;
            this.cartItems.next([...currentItems]);
        }
    }

    removeItem(productId: number) {
        const currentItems = this.getCartItems();
        const updatedItems = currentItems.filter(i => i.id !== productId);
        this.cartItems.next(updatedItems);
    }

    clearCart() {
        this.cartItems.next([]);
    }

    updateNote(productId: number, note: string) {
        const currentItems = this.getCartItems();
        const item = currentItems.find(i => i.id === productId);
        if (item) {
            item.note = note;
            this.cartItems.next([...currentItems]);
        }
    }

    /**
     * Đồng bộ giỏ hàng từ API Backend khi bàn đang có đơn UNPAID.
     * Dùng khi khách quét QR vào bàn đang có người ăn dở.
     */
    syncCartFromApi(apiItems: any[]) {
        const syncedItems: CartItem[] = apiItems.map(item => ({
            id: item.productId || item.id,
            name: item.productName || 'Sản phẩm',
            imageUrl: item.imageUrl || '',
            price: item.price,
            salePrice: null,
            quantity: item.quantity,
            note: item.note || '',
            showNote: false
        }));
        this.cartItems.next(syncedItems);
    }
}
