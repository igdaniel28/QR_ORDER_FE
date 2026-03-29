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
        path: 'tables',
        loadComponent: () =>
            import('./table/table.component').then(
                (m) => m.TableComponent
            ),
    },
    {
        path: 'menu',
        loadComponent: () =>
            import('./menu/menu.component').then(
                (m) => m.MenuComponent
            ),
    },
    {
        path: 'categories',
        loadComponent: () =>
            import('./categories/categories.component').then(
                (m) => m.CategoriesComponent
            ),
    },
    {
        path: 'promotions',
        loadComponent: () =>
            import('./promotions/promotions.component').then(
                (m) => m.PromotionsComponent
            ),
    },
    {
        path: 'staff',
        loadComponent: () =>
            import('./employees/employees.component').then(
                (m) => m.EmployeesComponent
            ),
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
];
