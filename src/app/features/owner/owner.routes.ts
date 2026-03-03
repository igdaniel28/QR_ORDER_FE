import { Routes } from '@angular/router';

export const ownerRoutes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./dashboard/owner-dashboard.component').then(
                (m) => m.OwnerDashboardComponent
            ),
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
