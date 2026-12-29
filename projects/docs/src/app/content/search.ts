import { sitePages, type DocsSitePage } from '../site-catalog';
import { catalogueEntries } from './component-catalogue';
import { componentReferences } from './component-reference';
import { searchApiIndex } from './search-api-index';

export type DocsSearchKind = 'Components' | 'Guides' | 'API';

export interface DocsSearchEntry {
  readonly kind: DocsSearchKind;
  readonly title: string;
  readonly detail: string;
  readonly path: string;
  readonly fragment?: string;
  /** Extra words that find the entry but aren't shown, like its daisyUI class. */
  readonly keywords?: string;
}

export interface DocsSearchGroup {
  readonly kind: DocsSearchKind;
  readonly entries: readonly DocsSearchEntry[];
}

const kinds: readonly DocsSearchKind[] = ['Components', 'Guides', 'API'];

/** Entry points documented on another component's page: that page, and extra words that find it. */
const sharedPages: Readonly<Record<string, { readonly page: string; readonly keywords: string }>> =
  {
    'data-table': { page: 'table', keywords: 'zdDataTable data table' },
  };

/** Suggestions per group before anything is typed, and the most results a group shows. */
export const suggestionLimit = 5;
export const resultLimit = 20;

const guideSections: Partial<Record<DocsSitePage['section'], string>> = {
  docs: 'Getting started',
  foundations: 'Resources',
  guides: 'Resources',
  resources: 'Resources',
};

/** Everything search can open: component pages, guides and their sections, and inputs. */
export function searchEntries(): readonly DocsSearchEntry[] {
  const components = catalogueEntries.flatMap((entry): DocsSearchEntry[] => {
    if (!entry.path) return [];
    const [selector = '', daisyClass = ''] = componentReferences[entry.id] ?? [];
    const shared = Object.values(sharedPages).filter(({ page }) => page === entry.id);
    return [
      {
        kind: 'Components',
        title: entry.name,
        detail: `${entry.category} · ${selector}`,
        path: entry.path,
        keywords: [daisyClass, ...shared.map(({ keywords }) => keywords)].join(' '),
      },
    ];
  });

  const guides = (sitePages as readonly DocsSitePage[]).flatMap((page): DocsSearchEntry[] => {
    const section = guideSections[page.section];
    if (!section) return [];
    const title = page.breadcrumbLabel ?? page.title;
    return [
      { kind: 'Guides', title, detail: `${section} · ${page.description}`, path: page.path },
      ...(page.tableOfContents ?? []).map((item): DocsSearchEntry => ({
        kind: 'Guides',
        title: item.label,
        detail: title,
        path: page.path,
        fragment: item.id,
      })),
    ];
  });

  const paths = new Map(catalogueEntries.map(entry => [entry.id, entry.path]));
  const api = searchApiIndex.flatMap(([id, classes]) => {
    const path = paths.get(sharedPages[id]?.page ?? id);
    if (!path) return [];
    return classes.flatMap(([name, inputs]) =>
      inputs.map(([input, type]): DocsSearchEntry => ({
        kind: 'API',
        title: `${name} · ${input}`,
        detail: `Input · ${type}`,
        path,
        fragment: 'api',
      })),
    );
  });

  // Whole guides before their sections, so an empty search suggests the pages.
  const pages = guides.filter(entry => !entry.fragment);
  return [...components, ...pages, ...guides.filter(entry => entry.fragment), ...api];
}

/**
 * Matches every typed word against title, detail and keywords. Titles that start with the query
 * come first; otherwise the order of `entries` is kept.
 */
export function searchDocs(
  query: string,
  entries: readonly DocsSearchEntry[],
): readonly DocsSearchGroup[] {
  const needle = query.trim().toLowerCase();
  const words = needle.split(/\s+/).filter(Boolean);
  const matches = entries.filter(entry => {
    const text = `${entry.title} ${entry.detail} ${entry.keywords ?? ''}`.toLowerCase();
    return words.every(word => text.includes(word));
  });
  const rank = (entry: DocsSearchEntry): number => {
    const title = entry.title.toLowerCase();
    return title.startsWith(needle) ? 0 : title.includes(needle) ? 1 : 2;
  };
  return kinds
    .map(kind => ({
      kind,
      entries: matches
        .filter(entry => entry.kind === kind)
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, needle ? resultLimit : suggestionLimit),
    }))
    .filter(group => group.entries.length > 0);
}
