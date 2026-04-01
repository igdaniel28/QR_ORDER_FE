import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-add-promotion-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MatIconModule],
  templateUrl: './add-promotion-modal.component.html',
  styleUrl: './add-promotion-modal.component.css'
})
export class AddPromotionModalComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    discountType: ['PERCENTAGE', Validators.required],
    discountValue: [null, [Validators.required, Validators.min(1)]],
  });

  // --- Date pickers ---
  startDay = ''; startMonth = ''; startYear = '';
  endDay = '';   endMonth = '';   endYear = '';
  startDateError = false;
  endDateError = false;

  readonly days   = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  readonly months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  readonly years  = Array.from({ length: 10 }, (_, i) => String(new Date().getFullYear() + i));

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isSubmitting = false;
  errorMessage: string | null = null;

  constructor(public dialogRef: MatDialogRef<AddPromotionModalComponent>) {}

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.previewUrl = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedFile = null;
    this.previewUrl = null;
  }

  onSubmit() {
    this.startDateError = !(this.startDay && this.startMonth && this.startYear);
    this.endDateError   = !(this.endDay   && this.endMonth   && this.endYear);

    if (this.form.invalid || this.startDateError || this.endDateError) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.value;
    const now = new Date();
    let startDate = '';
    
    if (Number(this.startYear) === now.getFullYear() &&
        Number(this.startMonth) === (now.getMonth() + 1) &&
        Number(this.startDay) === now.getDate()) {
      now.setMinutes(now.getMinutes() + 1); // Cấp thêm 1 phút tránh lỗi trễ mạng với BE (mốc hiện tại)
      startDate = now.toISOString();
    } else {
      startDate = new Date(`${this.startYear}-${this.startMonth}-${this.startDay}T00:00:00`).toISOString();
    }
    const endDate   = new Date(`${this.endYear}-${this.endMonth}-${this.endDay}T23:59:59`).toISOString();

    const requestData = {
      name: val.name,
      description: val.description || '',
      discountType: val.discountType,
      discountValue: Number(val.discountValue),
      startDate: startDate,
      endDate: endDate,
    };

    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(requestData)], { type: 'application/json' }));
    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    this.isSubmitting = true;
    this.errorMessage = null;

    this.http.post(`${environment.apiUrl}/api/promotions`, formData).subscribe({
      next: () => {
        this.dialogRef.close({ success: true });
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Có lỗi xảy ra. Vui lòng thử lại.';
        this.isSubmitting = false;
      }
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  get discountType() { return this.form.get('discountType')?.value; }
  get f() { return this.form.controls; }
}
