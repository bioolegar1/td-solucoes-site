import { Routes } from '@angular/router';

// `ngDevMode` vira `false` no build de produção, que então descarta o trecho inteiro.
// Com `isDevMode()` a rota só ficava desligada, e o código da vitrine ia junto no bundle.
declare const ngDevMode: unknown;

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage) },
  {
    path: 'servicos/:slug',
    loadComponent: () => import('./features/servico/servico.page').then((m) => m.ServicoPage),
  },
  {
    path: 'politica-de-privacidade',
    loadComponent: () => import('./features/politica/politica.page').then((m) => m.PoliticaPage),
  },
  // Pré-renderizada em `/404`; o `scripts/pos-build.mjs` a copia para `404.html`.
  {
    path: '404',
    loadComponent: () =>
      import('./features/nao-encontrada/nao-encontrada.page').then((m) => m.NaoEncontradaPage),
  },
  // Conferência do design system: só existe no `ng serve`, fora do build de produção e do prerender.
  ...(typeof ngDevMode !== 'undefined' && ngDevMode
    ? [
        {
          path: '_vitrine',
          loadComponent: () => import('./features/vitrine/vitrine.page').then((m) => m.VitrinePage),
        },
      ]
    : []),
  {
    path: '**',
    loadComponent: () =>
      import('./features/nao-encontrada/nao-encontrada.page').then((m) => m.NaoEncontradaPage),
  },
];
