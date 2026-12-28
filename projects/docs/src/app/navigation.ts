import {
  categorySlug,
  catalogueEntries,
  componentCategories,
  entriesInCategory,
  type CatalogueEntry,
} from './content/component-catalogue';
import {
  componentsPage,
  findSitePageById,
  homePage,
  installationPage,
  primaryNavigationPages,
  resourcesPage,
  stylingAndThemingPage,
  themesPage,
  tokensPage,
  typedVocabulariesPage,
  type DocsSitePage,
} from './site-catalog';
import type { DocsBreadcrumb } from './ui/shell/breadcrumbs.component';
import type { DocsPagerLink } from './ui/shell/pager.component';
import type { DocsNavItem } from './ui/shell/primary-nav.component';
import type { DocsSideNavGroup, DocsSideNavItem } from './ui/shell/side-nav.component';

/**
 * Pure functions that derive every navigation surface (header, side navigation, breadcrumbs,
 * pager) from the page catalogue and the component catalogue, so no list is written by hand.
 */

const repository = 'https://github.com/pranxy/zordon-ui';

export function primaryNavItems(): readonly DocsNavItem[] {
  return primaryNavigationPages().map(page => ({
    label: page.navigationLabel ?? pageLabel(page),
    path: page.path,
  }));
}

/** The page's own name: breadcrumbs, side navigation and the pager all use it. */
export function pageLabel(page: DocsSitePage): string {
  return page.breadcrumbLabel ?? page.title.replace(/ \| Zordon UI$/, '');
}

export function catalogueEntryForPage(page: DocsSitePage): CatalogueEntry | undefined {
  return catalogueEntries.find(entry => entry.path === page.path);
}

/** Section first, then the page. The logo already links home, so Home is not repeated. */
export function breadcrumbItems(page: DocsSitePage): readonly DocsBreadcrumb[] {
  const entry = catalogueEntryForPage(page);
  if (entry) {
    return [
      { label: 'Components', path: componentsPage.path },
      {
        label: entry.category,
        path: componentsPage.path,
        fragment: `cat-${categorySlug(entry.category)}`,
      },
      { label: pageLabel(page) },
    ];
  }
  const sections: Partial<Record<DocsSitePage['section'], DocsBreadcrumb>> = {
    docs: { label: 'Docs', path: installationPage.path },
    foundations: { label: 'Resources', path: resourcesPage.path },
    guides: { label: 'Resources', path: resourcesPage.path },
    system: { label: 'Home', path: homePage.path },
  };
  const section = sections[page.section];
  return [...(section ? [section] : []), { label: pageLabel(page) }];
}

export function pagerLinks(page: DocsSitePage): {
  readonly previous?: DocsPagerLink;
  readonly next?: DocsPagerLink;
} {
  const toLink = (target: DocsSitePage | undefined): DocsPagerLink | undefined =>
    target && { label: pageLabel(target), path: target.path };
  return {
    previous: toLink(findSitePageById(page.previousId)),
    next: toLink(findSitePageById(page.nextId)),
  };
}

const pageItem = (page: DocsSitePage): DocsSideNavItem => ({
  label: pageLabel(page),
  path: page.path,
});

/** The landing page and system pages use the full width; every other page has the sidebar. */
export function hasSideNavigation(page: DocsSitePage): boolean {
  return page.id !== homePage.id && page.section !== 'system';
}

/**
 * The same tree on every page. On a component page its category is expanded in place; the other
 * categories link to their section of the component index.
 */
export function sideNavigation(page: DocsSitePage): readonly DocsSideNavGroup[] {
  const current = catalogueEntryForPage(page)?.category;
  return [
    {
      label: 'Getting started',
      items: [homePage, installationPage, themesPage, tokensPage].map(pageItem),
    },
    {
      label: 'Components',
      items: [
        { label: 'All components', path: componentsPage.path },
        ...componentCategories.map((category): DocsSideNavItem =>
          category === current
            ? {
                label: category,
                children: entriesInCategory(category).map(({ name, path }) => ({
                  label: name,
                  path,
                })),
              }
            : {
                label: category,
                path: componentsPage.path,
                fragment: `cat-${categorySlug(category)}`,
              },
        ),
      ],
    },
    {
      // TODO: add "Migration guide" here once the project publishes one.
      label: 'Resources',
      items: [
        ...[stylingAndThemingPage, typedVocabulariesPage, resourcesPage].map(pageItem),
        {
          label: 'Changelog',
          href: `${repository}/blob/master/projects/components/CHANGELOG.md`,
        },
        { label: 'Contributing', href: `${repository}/blob/master/CONTRIBUTING.md` },
      ],
    },
  ];
}
