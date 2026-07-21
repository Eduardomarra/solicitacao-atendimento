import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./client-dashboard/client-dashboard.component').then(m => m.ClientDashboardComponent)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./solicitation-form/solicitation-form.component').then(m => m.SolicitationFormComponent)
  },
  {
    path: 'new/:id',
    loadComponent: () =>
      import('./solicitation-form/solicitation-form.component').then(m => m.SolicitationFormComponent)
  },
  {
    path: 'solicitation/:id',
    loadComponent: () =>
      import('./solicitation-detail/solicitation-detail.component').then(m => m.SolicitationDetailComponent)
  }
];
