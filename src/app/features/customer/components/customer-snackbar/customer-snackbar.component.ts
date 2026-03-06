import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

@Component({
  selector: 'app-customer-snackbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="customer-snackbar-content" [ngClass]="data.cssClass || 'success'">
      <span>{{ data.message }}</span>
    </div>
  `,
  styles: [`
    .customer-snackbar-content {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 288px; /* Ã‰p cá»©ng chiá»u rá»™ng 288px theo yÃªu cáº§u khÃ¡ch */
        height: 48px; /* Äá»™ cao tÆ°Æ¡ng Ä‘Æ°Æ¡ng thiáº¿t káº¿ */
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
        background-color: #8CC43F; /* Xanh lÃ¡ máº¡ */
    }
    
    .error {
        background-color: #DC3545; /* Äá» cáº£nh bÃ¡o */
    }
  `]
})
export class CustomerSnackbarComponent {
  constructor(
    @Inject(MAT_SNACK_BAR_DATA) public data: { message: string, cssClass?: string },
    public snackBarRef: MatSnackBarRef<CustomerSnackbarComponent>
  ) { }
}

