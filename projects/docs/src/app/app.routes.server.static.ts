import { RenderMode, type ServerRoute } from '@angular/ssr';
import { pageRedirects, sitePages } from './site-catalog';

/**
 * Replaces `app.routes.server.ts` in the `github-pages` build. A static host cannot render on
 * request, so every catalogue page is generated at build time.
 */
export const serverRoutes: ServerRoute[] = [
  ...pageRedirects.map(({ from }): ServerRoute => ({
    path: from.slice(1),
    renderMode: RenderMode.Prerender,
  })),
  ...sitePages.map((page): ServerRoute => ({
    path: page.path === '/' ? '' : page.path.slice(1),
    renderMode: RenderMode.Prerender,
  })),
  { path: '**', renderMode: RenderMode.Client },
];
