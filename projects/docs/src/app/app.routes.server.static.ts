import { RenderMode, type ServerRoute } from '@angular/ssr';
import { sitePages } from './site-catalog';

/**
 * Replaces `app.routes.server.ts` in the `github-pages` build. A static host cannot render on
 * request, so every catalogue page is generated at build time.
 */
export const serverRoutes: ServerRoute[] = [
  ...sitePages.map((page): ServerRoute => ({
    path: page.path === '/' ? '' : page.path.slice(1),
    renderMode: RenderMode.Prerender,
  })),
  { path: '**', renderMode: RenderMode.Client },
];
