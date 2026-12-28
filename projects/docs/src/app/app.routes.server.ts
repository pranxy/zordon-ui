import { RenderMode, type ServerRoute } from '@angular/ssr';
import { pageRedirects, sitePages, type DocsSitePage } from './site-catalog';

export function serverRouteForPage(page: DocsSitePage): ServerRoute {
  return {
    path: page.path === '/' ? '' : page.path.slice(1),
    renderMode: RenderMode.Server,
    ...(page.httpStatus === undefined ? {} : { status: page.httpStatus }),
  };
}

export const serverRoutes: ServerRoute[] = [
  {
    path: '__zordon-tests__/browser',
    renderMode: RenderMode.Client,
  },
  ...pageRedirects.map(({ from }): ServerRoute => ({
    path: from.slice(1),
    renderMode: RenderMode.Server,
    status: 301,
  })),
  ...sitePages.map(serverRouteForPage),
  {
    path: '**',
    renderMode: RenderMode.Server,
    status: 404,
  },
];
