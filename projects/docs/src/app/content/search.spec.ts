import { sitePages, type DocsSitePage } from '../site-catalog';
import {
  resultLimit,
  searchDocs,
  searchEntries,
  suggestionLimit,
  type DocsSearchEntry,
} from './search';

const entries = searchEntries();
const titles = (query: string, kind: DocsSearchEntry['kind']) =>
  searchDocs(query, entries)
    .find(group => group.kind === kind)
    ?.entries.map(entry => entry.title) ?? [];

describe('documentation search', () => {
  it('suggests pages from every group before anything is typed', () => {
    const groups = searchDocs('  ', entries);
    expect(groups.map(group => group.kind)).toEqual(['Components', 'Guides', 'API']);
    for (const group of groups) expect(group.entries).toHaveLength(suggestionLimit);
    expect(groups[1]?.entries.every(entry => !entry.fragment)).toBe(true);
  });

  it('puts titles that start with the query first', () => {
    expect(titles('BUTTON', 'Components')[0]).toBe('Button');
    expect(titles('tab', 'Components').slice(0, 2)).toEqual(['Table', 'Tabs']);
  });

  it('finds components by selector and daisyUI class', () => {
    expect(titles('zdTextInput', 'Components')).toEqual(['Text Input']);
    expect(titles('data table', 'Components')).toEqual(['Table']);
    expect(titles('modal-box', 'Components')).toEqual(['Modal']);
    expect(titles('zdTable', 'Components')).toEqual(['Table']);
  });

  it('finds guide sections and inputs, matching words in any order', () => {
    expect(titles('custom theme', 'Guides')).toContain('Create a custom theme');
    expect(titles('loading zdbutton', 'API')).toEqual(['ZdButton · loading']);

    // The part that draws rows is its own entry point, documented on the Table page.
    const [rowKey] = searchDocs('ZdTableData rowKey', entries).flatMap(group => group.entries);
    expect(rowKey).toMatchObject({ title: 'ZdTableData · rowKey', path: '/components/table' });
  });

  it('limits each group and returns no groups when nothing matches', () => {
    for (const group of searchDocs('a', entries)) {
      expect(group.entries.length).toBeLessThanOrEqual(resultLimit);
    }
    expect(searchDocs('no such thing', entries)).toEqual([]);
  });

  it('only leads to public pages', () => {
    const pages = sitePages as readonly DocsSitePage[];
    const paths = new Set(pages.filter(page => page.indexable).map(page => page.path));
    for (const entry of entries) expect(paths.has(entry.path), entry.title).toBe(true);
  });
});
