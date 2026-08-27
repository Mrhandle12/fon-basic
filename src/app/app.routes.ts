import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'market' },
      {
        path: 'market',
        loadComponent: () => import('./pages/market/market.page').then((m) => m.MarketPage),
      },
      {
        path: 'discover',
        loadComponent: () =>
          import('./pages/discover/discover.page').then((m) => m.DiscoverPage),
      },
      {
        path: 'alerts',
        loadComponent: () => import('./pages/alerts/alerts.page').then((m) => m.AlertsPage),
      },
    ],
  },
  {
    path: 'fund/:code',
    loadComponent: () =>
      import('./pages/fund-detail/fund-detail.page').then((m) => m.FundDetailPage),
  },
  { path: '**', redirectTo: 'market' },
];
