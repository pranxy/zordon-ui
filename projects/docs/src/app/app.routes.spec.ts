import { routes } from './app.routes';
import { serverRouteForPage } from './app.routes.server';
import { installationPage, pageRedirects, sitePages } from './site-catalog';

describe('documentation client routes', () => {
  it('exposes every catalogue path before the wildcard route', () => {
    const catalogueRoutePaths = routes
      .filter(route => route.loadComponent && route.path !== '**')
      .filter(route => !route.path?.startsWith('__zordon-tests__/'))
      .map(route => (route.path === '' ? '/' : `/${route.path}`));

    expect(catalogueRoutePaths).toEqual(sitePages.map(page => page.path));
    expect(routes.at(-1)?.path).toBe('**');
  });

  it('redirects moved addresses to pages that exist', () => {
    const paths = new Set<string>(sitePages.map(page => page.path));
    for (const { from, to } of pageRedirects) {
      expect(routes.find(route => `/${route.path}` === from)?.redirectTo, from).toBe(to);
      expect(paths.has(to), to).toBe(true);
      expect(paths.has(from), from).toBe(false);
    }
  });

  it('keeps indexability independent from HTTP status', () => {
    const route = serverRouteForPage({ ...installationPage, indexable: false });

    expect('status' in route).toBe(false);
  });
});
