import { Routes } from '@angular/router';

export const customerRoutes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./dashboard/customer-dashboard.component').then(
                (m) => m.CustomerDashboardComponent
            ),
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
