import { RenderMode, ServerRoute } from '@angular/ssr';
import { SERVICOS } from './conteudo/servicos';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'servicos/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SERVICOS.map((s) => ({ slug: s.slug })),
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
