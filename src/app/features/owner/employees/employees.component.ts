import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { EmployeeResponse } from '../../../core/models/employee.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminSnackbarComponent } from '../../admin/components/admin-snackbar/admin-snackbar.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { AddEmployeeModalComponent } from './add-employee-modal/add-employee-modal.component';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.css'
})
export class EmployeesComponent implements OnInit {
  private adminService = inject(AdminService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  allEmployees: EmployeeResponse[] = [];
  displayedEmployees: EmployeeResponse[] = [];
  
  isLoading = true;
  searchKeyword = '';
  selectedRole = '';

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.isLoading = true;
    this.adminService.getEmployees().subscribe({
      next: (res) => {
        this.allEmployees = (res || []).map((emp: any) => ({
          ...emp,
          isActive: emp.isActive === 1 || emp.isActive === true || emp.active === 1 || emp.active === true || emp.is_active === 1 || emp.is_active === true
        }));
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách nhân viên', err);
        this.showSnackbar('Lỗi kết nối máy chủ', 'error');
        this.isLoading = false;
      }
    });
  }

  onSearch(event: any) {
    this.searchKeyword = event.target.value.toLowerCase().trim();
    this.applyFilters();
  }

  onRoleFilter(event: any) {
    this.selectedRole = event.target.value;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.allEmployees;
    
    if (this.selectedRole) {
      filtered = filtered.filter(emp => emp.role === this.selectedRole);
    }
    
    if (this.searchKeyword) {
      filtered = filtered.filter(emp => 
        emp.fullName.toLowerCase().includes(this.searchKeyword) ||
        emp.userName.toLowerCase().includes(this.searchKeyword)
      );
    }
    
    this.displayedEmployees = filtered;
  }

  getRoleLabel(role: string): string {
    const roles: { [key: string]: string } = {
      'CASHIER': 'Thu ngân',
      'SERVER': 'Phục vụ',
      'CHEF': 'Bếp',
      'OWNER': 'Chủ quán'
    };
    return roles[role] || role;
  }

  getRoleClass(role: string): string {
    const classes: { [key: string]: string } = {
      'CASHIER': 'role-cashier',
      'SERVER': 'role-server',
      'CHEF': 'role-chef'
    };
    return classes[role] || '';
  }

  openAddModal() {
    const dialogRef = this.dialog.open(AddEmployeeModalComponent, {
      width: '500px',
      maxWidth: '95vw',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.success) {
        this.loadEmployees();
        this.showSnackbar(result.message || 'Thêm nhân viên thành công!', 'success');
      }
    });
  }

  toggleActive(emp: EmployeeResponse) {
    const actionStr = emp.isActive ? 'khóa' : 'mở khóa';
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xác nhận trạng thái',
        message: `Bạn có chắc chắn muốn ${actionStr} tài khoản nhân viên "${emp.fullName}" không?`,
        confirmText: 'Xác nhận',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.toggleActive(emp.userId).subscribe({
          next: () => {
            emp.isActive = !emp.isActive; // cập nhật UI ngay lập tức
            this.showSnackbar(`Đã ${actionStr} tài khoản thành công!`, 'success');
          },
          error: (err) => {
            console.error('Lỗi khi toggle tài khoản:', err);
            this.showSnackbar('Có lỗi xảy ra', 'error');
          }
        });
      }
    });
  }

  resetPassword(emp: EmployeeResponse) {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      width: '400px',
      data: {
        title: 'Xác nhận reset mật khẩu',
        message: `Bạn có chắc chắn muốn reset mật khẩu của "${emp.fullName}" về mặc định "VibeFoodie@123"? Nhân viên sẽ phải đổi mật khẩu ở lần đăng nhập tiếp theo.`,
        confirmText: 'Xác nhận reset',
        cancelText: 'Hủy'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.resetPassword(emp.userId).subscribe({
          next: (res) => {
            this.showSnackbar(res.message || 'Reset mật khẩu thành công!', 'success');
          },
          error: (err) => {
            console.error('Lỗi khi reset mật khẩu:', err);
            this.showSnackbar('Có lỗi xảy ra', 'error');
          }
        });
      }
    });
  }

  private showSnackbar(message: string, type: 'success' | 'error') {
    const isSuccess = type === 'success';
    this.snackBar.openFromComponent(AdminSnackbarComponent, {
      data: { message: message, cssClass: type },
      duration: type === 'success' ? 5000 : 3000, 
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: isSuccess 
        ? ['custom-success-snackbar', 'no-padding-snackbar'] 
        : ['custom-error-snackbar', 'no-padding-snackbar']
    });
  }
}
