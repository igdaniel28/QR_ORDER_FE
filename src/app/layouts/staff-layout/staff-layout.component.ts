import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
    selector: 'app-staff-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './staff-layout.component.html',
    styleUrl: './staff-layout.component.css'
})
export class StaffLayoutComponent { }
