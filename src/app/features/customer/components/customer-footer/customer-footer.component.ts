import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-customer-footer',
    standalone: true,
    imports: [CommonModule, MatIconModule, RouterModule],
    templateUrl: './customer-footer.component.html',
    styleUrl: './customer-footer.component.css'
})
export class CustomerFooterComponent {
}
