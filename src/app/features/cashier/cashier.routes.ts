import { Routes } from '@angular/router';

export const cashierRoutes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./dashboard/cashier-dashboard.component').then(
                (m) => m.CashierDashboardComponent
            ),
    },
    {
        path: 'tables',
        loadComponent: () =>
            import('./cashier-table-grid/cashier-table-grid.component').then(
                (m) => m.CashierTableGridComponent
            ),
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
