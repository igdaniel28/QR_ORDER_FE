import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-owner-layout',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
    templateUrl: './owner-layout.component.html',
    styleUrl: './owner-layout.component.css'
})
export class OwnerLayoutComponent {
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
