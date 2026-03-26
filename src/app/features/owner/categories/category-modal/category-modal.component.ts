import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-category-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule],
  templateUrl: './category-modal.component.html',
  styleUrl: './category-modal.component.css'
})
export class CategoryModalComponent implements OnInit {
  categoryForm: FormGroup;
  isEditMode = false;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    public dialogRef: MatDialogRef<CategoryModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]]
    });
  }

  ngOnInit() {
    if (this.data?.category) {
      this.isEditMode = true;
      this.categoryForm.patchValue({
        name: this.data.category.name,
        description: this.data.category.description
      });
    }
  }

  onSubmit() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const payload = this.categoryForm.value;

    if (this.isEditMode) {
      this.http.put(`${environment.apiUrl}/api/category/${this.data.category.id}`, payload).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.dialogRef.close({ success: true });
        },
        error: (err) => {
          this.isSubmitting = false;
          alert(`Lỗi: ${err.error?.message || err.message}`);
        }
      });
    } else {
      this.http.post(`${environment.apiUrl}/api/category`, payload).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.dialogRef.close({ success: true });
        },
        error: (err) => {
          this.isSubmitting = false;
          alert(`Lỗi: ${err.error?.message || err.message}`);
        }
      });
    }
  }

  closeModal() {
    this.dialogRef.close();
  }
}
