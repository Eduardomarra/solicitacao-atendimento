import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./user-management/user-management.component').then(m => m.UserManagementComponent)
  },
  {
    path: 'coverage',
    loadComponent: () =>
      import('./coverage-management/coverage-management.component').then(m => m.CoverageManagementComponent)
  },
  {
    path: 'solicitations',
    loadComponent: () =>
      import('./solicitation-list/solicitation-list.component').then(m => m.SolicitationListComponent)
  },
  {
    path: 'solicitations/new',
    loadComponent: () =>
      import('./admin-solicitation-form/admin-solicitation-form.component').then(m => m.AdminSolicitationFormComponent)
  },
  {
    path: 'solicitations/edit/:id',
    loadComponent: () =>
      import('./admin-solicitation-form/admin-solicitation-form.component').then(m => m.AdminSolicitationFormComponent)
  },
  {
    path: 'solicitations/:id',
    loadComponent: () =>
      import('./solicitation-detail/solicitation-detail.component').then(m => m.SolicitationDetailComponent)
  }
];
