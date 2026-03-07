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
        path: 'cart',
        loadComponent: () =>
            import('./cart/customer-cart.component').then(
                (m) => m.CustomerCartComponent
            )
    },
    {
        path: 'order-history',
        loadComponent: () =>
            import('./order-history/order-history.component').then(
                (m) => m.OrderHistoryComponent
            )
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
