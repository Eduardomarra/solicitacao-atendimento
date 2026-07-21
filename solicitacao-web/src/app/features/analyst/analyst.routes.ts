import { Routes } from '@angular/router';

export const ANALYST_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./analyst-dashboard/analyst-dashboard.component').then(m => m.AnalystDashboardComponent)
  },
  {
    path: 'detail/:id',
    loadComponent: () =>
      import('./analyst-detail/analyst-detail.component').then(m => m.AnalystDetailComponent)
  }
];
