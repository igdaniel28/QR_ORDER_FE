import { Routes } from '@angular/router';

export const staffRoutes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./dashboard/staff-dashboard.component').then(
                (m) => m.StaffDashboardComponent
            ),
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
