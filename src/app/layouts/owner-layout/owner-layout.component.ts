import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
    selector: 'app-owner-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './owner-layout.component.html',
    styleUrl: './owner-layout.component.css'
})
export class OwnerLayoutComponent { }
