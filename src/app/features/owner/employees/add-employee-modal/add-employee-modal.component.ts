import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { AdminService } from '../../../../core/services/admin.service';
import { CreateEmployeeRequest } from '../../../../core/models/employee.model';

@Component({
  selector: 'app-add-employee-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './add-employee-modal.component.html',
  styleUrl: './add-employee-modal.component.css'
})
export class AddEmployeeModalComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddEmployeeModalComponent>);
  private adminService = inject(AdminService);

  form: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  constructor() {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      userName: ['', [Validators.required, Validators.minLength(3)]],
      role: ['', Validators.required]
    });
  }

  get f() { return this.form.controls; }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const request: CreateEmployeeRequest = {
      fullName: this.form.value.fullName.trim(),
      userName: this.form.value.userName.trim(),
      role: this.form.value.role
    };

    this.adminService.createEmployee(request).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.dialogRef.close({ 
          success: true, 
          message: res.message || 'Thêm nhân viên thành công! Mật khẩu mặc định: VibeFoodie@123' 
        });
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 409) {
           this.errorMessage = 'Tên đăng nhập đã tồn tại trong hệ thống. Vui lòng chọn tên khác.';
        } else {
           this.errorMessage = err.error?.message || 'Có lỗi xảy ra khi tạo tài khoản nhân viên.';
        }
        console.error('Error creating employee:', err);
      }
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
