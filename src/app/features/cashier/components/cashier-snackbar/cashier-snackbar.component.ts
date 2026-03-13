import { Component, Inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_SNACK_BAR_DATA, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-cashier-snackbar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './cashier-snackbar.component.html',
  styleUrl: './cashier-snackbar.component.css',
  encapsulation: ViewEncapsulation.None
})
export class CashierSnackbarComponent {
  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: { message: string, cssClass: string }) {}
}
