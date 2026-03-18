import { Routes } from '@angular/router';
import { OwnerLayoutComponent } from './layouts/owner-layout/owner-layout.component';
import { CashierLayoutComponent } from './layouts/cashier-layout/cashier-layout.component';
import { StaffLayoutComponent } from './layouts/staff-layout/staff-layout.component';
import { CustomerLayoutComponent } from './layouts/customer-layout/customer-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () =>
            import('./features/owner/login/login.component').then(
                (m) => m.LoginComponent
            ),
    },
    {
        path: 'owner',
        component: OwnerLayoutComponent,
        canActivate: [authGuard],
        data: { role: 'OWNER' },
        children: [
            {
                path: '',
                loadChildren: () =>
                    import('./features/owner/owner.routes').then((m) => m.ownerRoutes),
            },
        ],
    },
    {
        path: 'cashier',
        component: CashierLayoutComponent,
        canActivate: [authGuard],
        data: { role: ['CASHIER', 'OWNER'] },
        children: [
            {
                path: '',
                loadChildren: () =>
                    import('./features/cashier/cashier.routes').then(
                        (m) => m.cashierRoutes
                    ),
            },
        ],
    },
    {
        path: 'staff',
        component: StaffLayoutComponent,
        canActivate: [authGuard],
        data: { role: 'SERVER' },
        children: [
            {
                path: '',
                loadChildren: () =>
                    import('./features/staff/staff.routes').then((m) => m.staffRoutes),
            },
        ],
    },
    {
        path: 'customer',
        component: CustomerLayoutComponent,
        children: [
            {
                path: '',
                loadChildren: () =>
                    import('./features/customer/customer.routes').then(
                        (m) => m.customerRoutes
                    ),
            },
        ],
    },
    {
        path: '',
        redirectTo: 'customer',
        pathMatch: 'full',
    },
    {
        path: '**',
        redirectTo: 'customer',
    },
];
