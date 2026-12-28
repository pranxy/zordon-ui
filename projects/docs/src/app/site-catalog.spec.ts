import { catalogueEntries } from './content/component-catalogue';
import {
  componentReferencePages,
  componentsPage,
  installationPage,
  homePage,
  primaryNavigationPages,
  sitePages,
  themesPage,
  tokensPage,
  validateSitePages,
} from './site-catalog';

describe('documentation site catalogue', () => {
  it('accepts the real catalogue', () => {
    expect(validateSitePages(sitePages)).toEqual([]);
  });

  it('rejects duplicate page identifiers and paths', () => {
    const issues = validateSitePages([
      homePage,
      { ...installationPage, id: homePage.id },
      { ...installationPage, id: 'duplicate-path', path: homePage.path },
    ]);
    const message = issues.join('\n');

    expect(message).toContain(homePage.id);
    expect(message).toContain(homePage.path);
    expect(message.toLowerCase()).toContain('duplicate');
  });

  it('rejects parent, previous, and next references to missing page identifiers', () => {
    const issues = validateSitePages([
      homePage,
      {
        ...installationPage,
        parentId: 'missing-parent',
        previousId: 'missing-previous',
        nextId: 'missing-next',
      },
    ]);
    const message = issues.join('\n');

    expect(message).toContain('missing-parent');
    expect(message).toContain('missing-previous');
    expect(message).toContain('missing-next');
  });

  it('rejects a malformed path and an indexable system page', () => {
    const issues = validateSitePages([
      homePage,
      {
        ...installationPage,
        id: 'invalid-page',
        indexable: true,
        path: 'missing-leading-slash',
        section: 'system',
      },
    ]);
    const message = issues.join('\n');

    expect(message).toContain('missing-leading-slash');
    expect(message).toContain('invalid-page');
    expect(message.toLowerCase()).toContain('indexable');
  });

  it('provides ordered primary navigation from the catalogue', () => {
    expect(primaryNavigationPages().map(page => page.path)).toEqual([
      installationPage.path,
      componentsPage.path,
      themesPage.path,
      tokensPage.path,
    ]);
  });

  it('gives every component page the shared reference outline around its examples', () => {
    const componentPages = sitePages.filter(page => page.path.startsWith('/components/'));
    expect(componentPages.length).toBeGreaterThan(0);
    for (const page of componentPages) {
      const topLevel = (page.tableOfContents ?? [])
        .filter(entry => entry.level === undefined)
        .map(entry => entry.id);
      expect(topLevel, page.id).toEqual([
        'playground',
        'examples',
        'install',
        'api',
        'accessibility',
        'customization',
        'ssr',
      ]);
      expect(page.path, page.id).toBe(`/components/${page.id}`);
      expect(page.parentId, page.id).toBe(componentsPage.id);
    }
  });

  it('chains component pages into one previous/next sequence', () => {
    const componentPages = sitePages.filter(page => page.path.startsWith('/components/'));
    for (const [index, page] of componentPages.entries()) {
      const next = componentPages[index + 1];
      if (next) {
        expect(page.nextId, page.id).toBe(next.id);
        expect(next.previousId, next.id).toBe(page.id);
      }
    }
  });

  it('orders component reference pages like the catalogue', () => {
    const referenced = catalogueEntries.filter(entry => entry.path).map(entry => entry.id);
    expect(componentReferencePages.map(page => page.id)).toEqual(referenced);
  });
});
