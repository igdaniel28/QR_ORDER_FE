import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

export interface Category {
    id: number;
    name: string;
}

@Component({
    selector: 'app-category-filter',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './category-filter.component.html',
    styleUrl: './category-filter.component.css'
})
export class CategoryFilterComponent implements OnInit {
    private http = inject(HttpClient);

    categories: Category[] = [];
    selectedCategoryId: number | null = null;

    @Output() categorySelected = new EventEmitter<number | null>();

    ngOnInit() {
        this.loadCategories();
    }

    loadCategories() {
        this.http.get<any>(`${environment.apiUrl}/api/category`).subscribe({
            next: (res) => {
                this.categories = res.data || res;
            },
            error: (err) => {
                console.error('Lỗi khi tải danh mục:', err);
            }
        });
    }

    selectCategory(categoryId: number | null) {
        this.selectedCategoryId = categoryId;
        this.categorySelected.emit(categoryId);
    }
}
