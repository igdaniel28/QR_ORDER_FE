import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

@Component({
    selector: 'app-admin-snackbar',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="admin-snackbar-content" [ngClass]="data.cssClass || 'success'">
      <span>{{ data.message }}</span>
    </div>
  `,
    styles: [`
    .admin-snackbar-content {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 288px;
        height: 48px;
        color: #ffffff;
        font-family: 'Be Vietnam Pro', sans-serif;
        font-weight: 700;
        font-size: 0.95rem;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        text-align: center;
        box-sizing: border-box;
    }
    
    .success {
        background-color: #8CC43F; /* Xanh lá mạ */
    }
    
    .error {
        background-color: #DC3545; /* Đỏ cảnh báo */
    }
  `]
})
export class AdminSnackbarComponent {
    constructor(
        @Inject(MAT_SNACK_BAR_DATA) public data: { message: string, cssClass?: string },
        public snackBarRef: MatSnackBarRef<AdminSnackbarComponent>
    ) { }
}
