import { Routes } from '@angular/router';
import { requireRole, requireSession } from './core/guards/session.guard';
import { unsavedChanges } from './core/guards/unsaved-changes.guard';

export const routes: Routes = [
  {
    path: 'admin/connexion',
    title: 'Connexion',
    loadComponent: () => import('./features/admin/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [requireSession],
    loadComponent: () => import('./layout/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        title: 'Tableau de bord',
        loadComponent: () => import('./features/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'produits',
        title: 'Produits',
        canActivate: [requireRole('ADMIN', 'EDITOR')],
        loadComponent: () => import('./features/admin/products/product-list').then((m) => m.ProductList),
      },
      {
        path: 'produits/:id',
        title: 'Produit',
        canActivate: [requireRole('ADMIN', 'EDITOR')],
        canDeactivate: [unsavedChanges],
        loadComponent: () => import('./features/admin/products/product-editor').then((m) => m.ProductEditor),
      },
      {
        path: 'categories',
        title: 'Catégories',
        canActivate: [requireRole('ADMIN', 'EDITOR')],
        loadComponent: () => import('./features/admin/categories/categories').then((m) => m.Categories),
      },
      {
        path: 'devis',
        title: 'Demandes de devis',
        canActivate: [requireRole('ADMIN', 'SALES')],
        loadComponent: () => import('./features/admin/quotes/quotes').then((m) => m.Quotes),
      },
      {
        path: 'pages',
        title: 'Pages du site',
        canActivate: [requireRole('ADMIN', 'EDITOR')],
        loadComponent: () => import('./features/admin/pages/pages').then((m) => m.Pages),
      },
      {
        path: 'reglages',
        title: 'Réglages',
        canActivate: [requireRole('ADMIN')],
        canDeactivate: [unsavedChanges],
        loadComponent: () => import('./features/admin/settings/settings').then((m) => m.Settings),
      },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layout/site-layout/site-layout').then((m) => m.SiteLayout),
    children: [
      { path: '', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
      {
        path: 'solutions',
        title: 'Solutions',
        loadComponent: () => import('./features/solutions/solutions').then((m) => m.Solutions),
      },
      {
        path: 'entreprise',
        title: 'Entreprise',
        loadComponent: () => import('./features/company/company').then((m) => m.Company),
      },
      {
        path: 'produits',
        title: 'Nos produits',
        loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
      },
      {
        path: 'produits/:slug',
        title: 'Produit',
        loadComponent: () => import('./features/catalog/product-page').then((m) => m.ProductPage),
      },
      {
        path: 'devis',
        title: 'Ma demande de devis',
        loadComponent: () => import('./features/quote/quote').then((m) => m.Quote),
      },
      {
        path: 'contact',
        title: 'Contact',
        loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
      },
      {
        path: 'pages/:slug',
        loadComponent: () => import('./features/content-page/content-page').then((m) => m.ContentPage),
      },
      {
        path: '**',
        title: 'Page introuvable',
        loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
