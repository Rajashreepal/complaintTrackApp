import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  {
    path: 'auth',
    loadComponent: () =>
      import('./components/auth/auth.component').then(m => m.AuthComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'new-complaint',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/new-complaint/new-complaint.component').then(m => m.NewComplaintComponent),
  },
  {
    path: 'complaint/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/complaint-detail/complaint-detail.component').then(m => m.ComplaintDetailComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
  },
  { path: '**', redirectTo: 'auth' },
];
