import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { EMPTY_PAGES } from './pages/placeholder/empty-pages';

export const routes: Routes = [
  { path: 'login', title: 'Sign in | Ulap', loadComponent: () => import('./pages/login/login').then((m) => m.Login) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Dashboard | Ulap', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'orders', title: 'Orders | Ulap', loadComponent: () => import('./pages/orders/orders').then((m) => m.Orders) },
      { path: 'settings', title: 'Settings | Ulap', loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings) },
      { path: 'ui-kit', title: 'UI kit | Ulap', loadComponent: () => import('./pages/ui-kit/ui-kit').then((m) => m.UiKit) },
      // Empty pages: each section shows its own "nothing here yet" state until you build it
      ...EMPTY_PAGES.map((page) => ({
        path: page.path,
        title: `${page.title} | Ulap`,
        data: page,
        loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.Placeholder),
      })),
    ],
  },
  { path: 'error/:code', title: 'Error | Ulap', loadComponent: () => import('./pages/error/error-page').then((m) => m.ErrorPage) },
  { path: '**', title: 'Page not found | Ulap', loadComponent: () => import('./pages/error/error-page').then((m) => m.ErrorPage) },
];
