import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-cashier-layout',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
    templateUrl: './cashier-layout.component.html',
    styleUrl: './cashier-layout.component.css'
})
export class CashierLayoutComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    isSidebarCollapsed = false;

    toggleSidebar() {
        this.isSidebarCollapsed = !this.isSidebarCollapsed;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/owner/login']);
    }
}
