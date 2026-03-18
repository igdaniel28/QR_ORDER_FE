import { Component, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-staff-layout',
    standalone: true,
    imports: [RouterOutlet, MatIconModule, MatMenuModule],
    templateUrl: './staff-layout.component.html',
    styleUrl: './staff-layout.component.css'
})
export class StaffLayoutComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    fullName = this.authService.getFullName() || 'Tên nhân viên';

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
