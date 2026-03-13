import { Routes } from '@angular/router';

export const cashierRoutes: Routes = [
    {
        path: 'tables',
        loadComponent: () =>
            import('./cashier-table-grid/cashier-table-grid.component').then(
                (m) => m.CashierTableGridComponent
            ),
    },
    {
        path: '',
        redirectTo: 'tables',
        pathMatch: 'full',
    },
];
