import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Component({
    selector: 'app-add-product-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule],
    templateUrl: './add-product-modal.component.html',
    styleUrl: './add-product-modal.component.css'
})
export class AddProductModalComponent implements OnInit {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    public dialogRef = inject(MatDialogRef<AddProductModalComponent>);

    productForm: FormGroup;
    categories: any[] = [];
    selectedFile: File | null = null;
    imagePreview: string | null = null;
    isSubmitting = false;

    // Biến dùng để hiển thị giá trị đã format trên giao diện
    displayPrice: string = '';

    constructor() {
        this.productForm = this.fb.group({
            name: ['', [Validators.required, Validators.maxLength(200)]],
            description: ['', [Validators.maxLength(400)]],
            price: [null, [Validators.required, Validators.min(1)]],
            categoryId: [null, Validators.required],
            isBestSeller: [false]
        });
    }

    ngOnInit() {
        this.loadCategories();
    }

    loadCategories() {
        this.http.get<any>(`${environment.apiUrl}/api/category`).subscribe({
            next: (res) => {
                // Backend trả về mảng trực tiếp hoặc bọc trong thuộc tính data
                this.categories = res.data || res || [];
            },
            error: (err) => console.error('Lỗi tải danh mục:', err)
        });
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;

            // Tạo preview ảnh
            const reader = new FileReader();
            reader.onload = (e: any) => {
                this.imagePreview = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    removeImage() {
        this.selectedFile = null;
        this.imagePreview = null;
    }

    // Hàm xử lý định dạng khi người dùng gõ vào ô Giá
    onPriceInput(event: any) {
        // 1. Lọc bỏ tất cả ký tự không phải số
        let value = event.target.value.replace(/\D/g, '');

        // 2. Cập nhật lại giá trị hiển thị dạng 45.000
        if (value) {
            this.displayPrice = Number(value).toLocaleString('vi-VN');
            // 3. Cập nhật giá trị thật (số nguyên) vào Form Control để gửi BE
            this.productForm.get('price')?.setValue(Number(value));
        } else {
            this.displayPrice = '';
            this.productForm.get('price')?.setValue(null);
        }
    }

    onSubmit() {
        if (this.productForm.invalid) {
            this.productForm.markAllAsTouched();
            return;
        }

        this.isSubmitting = true;
        const formValues = this.productForm.value;

        const requestData = {
            name: formValues.name,
            description: formValues.description,
            price: formValues.price,
            categoryId: formValues.categoryId,
            isBestSeller: formValues.isBestSeller
        };

        const formData = new FormData();
        // Tạo Blob từ đối tượng JSON và chỉ định type là application/json
        formData.append('data', new Blob([JSON.stringify(requestData)], { type: 'application/json' }));

        if (this.selectedFile) {
            formData.append('file', this.selectedFile);
        }

        this.http.post<any>(`${environment.apiUrl}/api/products`, formData).subscribe({
            next: (res) => {
                this.isSubmitting = false;
                this.dialogRef.close({ success: true });
            },
            error: (err) => {
                this.isSubmitting = false;
                console.error('Lỗi khi thêm món mới:', err);
                // Hiển thị alert tạm thời, nếu muốn xịn hơn có thể dùng SnackBar
                alert(`Lỗi thêm món: ${err.error?.message || 'Không thể tạo món ăn'}`);
            }
        });
    }

    closeModal() {
        this.dialogRef.close();
    }
}
