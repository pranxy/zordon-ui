import { breadcrumbItems, pagerLinks, primaryNavItems, sideNavigation } from './navigation';
import { buttonPage, installationPage, notFoundPage, sitePages } from './site-catalog';

describe('derived navigation', () => {
  it('builds primary navigation from the page catalogue', () => {
    expect(primaryNavItems().map(item => item.label)).toEqual([
      'Docs',
      'Components',
      'Themes',
      'Tokens',
    ]);
  });

  it('puts the section and category before a component in breadcrumbs', () => {
    expect(breadcrumbItems(buttonPage)).toEqual([
      { label: 'Components', path: '/components' },
      { label: 'Actions', path: '/components', fragment: 'cat-actions' },
      { label: 'Button' },
    ]);
  });

  it('labels the not-found breadcrumb without the site-title suffix', () => {
    expect(breadcrumbItems(notFoundPage).at(-1)?.label).toBe('Page not found');
  });

  it('expands only the current category in the side navigation', () => {
    const [start, components, resources] = sideNavigation(buttonPage);
    expect([start?.label, components?.label, resources?.label]).toEqual([
      'Getting started',
      'Components',
      'Resources',
    ]);
    const expanded = components?.items.filter(item => item.children);
    expect(expanded?.map(item => item.label)).toEqual(['Actions']);
    expect(expanded?.[0]?.children?.map(item => item.label)).toEqual([
      'Button',
      'Dropdown',
      'FAB / Speed Dial',
      'Modal',
      'Swap',
      'Theme Controller',
    ]);
    expect(sideNavigation(installationPage)[1]?.items.some(item => item.children)).toBe(false);
  });

  it('only links side navigation to real pages', () => {
    const paths = new Set<string>(sitePages.map(page => page.path));
    for (const page of sitePages) {
      for (const item of sideNavigation(page).flatMap(group => group.items)) {
        for (const { path } of [item, ...(item.children ?? [])]) {
          if (path) expect(paths.has(path), `${page.id} → ${path}`).toBe(true);
        }
      }
    }
  });

  it('links the pager in side navigation order', () => {
    expect(pagerLinks(installationPage)).toEqual({
      previous: { label: 'Introduction', path: '/' },
      next: { label: 'Themes & dark mode', path: '/docs/themes' },
    });
  });
});
