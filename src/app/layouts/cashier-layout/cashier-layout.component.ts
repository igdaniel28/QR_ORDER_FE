import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
    selector: 'app-cashier-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './cashier-layout.component.html',
    styleUrl: './cashier-layout.component.css'
})
export class CashierLayoutComponent { }
