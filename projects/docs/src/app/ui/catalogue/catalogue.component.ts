import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import {
  catalogueEntries,
  categorySlug,
  componentCategories,
  entriesInCategory,
  type ComponentCategory,
} from '../../content/component-catalogue';
import { filterCatalogue } from '../../content/component-summaries';
import { DocsChipGroupComponent, type DocsChipOption } from '../reference/chip-group.component';
import { DocsComponentCardComponent } from './component-card.component';

/**
 * Filterable component catalogue. The category lives in the URL (`?category=data-input`) so
 * filtered views are linkable and server-rendered; the text query is local to the viewer.
 */
@Component({
  selector: 'docs-catalogue',
  imports: [DocsChipGroupComponent, DocsComponentCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters">
      <label class="search">
        <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span class="docs-visually-hidden">Filter components</span>
        <input
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder="Filter by name or selector"
          [value]="query()"
          (input)="query.set($any($event.target).value)"
        />
        <span class="count" role="status">
          {{ visibleCount() === 1 ? '1 component' : visibleCount() + ' components' }}
        </span>
      </label>
      <docs-chip-group
        label="Category"
        appearance="pill"
        [hideLegend]="true"
        [options]="categoryOptions"
        [value]="category()"
        (valueChange)="selectCategory($event)"
      />
    </div>

    @for (group of groups(); track group.category) {
      <section [attr.aria-labelledby]="'cat-' + slug(group.category)">
        <div class="heading">
          <h2 [id]="'cat-' + slug(group.category)">{{ group.category }}</h2>
          <span class="docs-muted">{{ group.entries.length }}</span>
        </div>
        <ul>
          @for (entry of group.entries; track entry.id) {
            <li><docs-component-card [entry]="entry" /></li>
          }
        </ul>
      </section>
    } @empty {
      <p class="empty">
        No components match “{{ query().trim() }}”. Try a daisyUI class name, like <code>btn</code>.
      </p>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5rem;
    }

    .filters {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1rem;
    }

    .search {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      max-inline-size: 32.5rem;
      block-size: 3rem;
      padding-inline: 1rem;
      border: 1px solid var(--docs-border-strong);
      border-radius: 0.75rem;
      background: var(--docs-surface);
      color: var(--docs-muted-text);
      cursor: text;
    }

    .search:focus-within {
      outline: 2px solid var(--docs-accent-strong);
      outline-offset: 2px;
    }

    input {
      flex: 1;
      min-inline-size: 0;
      block-size: 100%;
      padding: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--docs-text);
    }

    input::placeholder {
      color: var(--docs-muted-text);
      opacity: 1;
    }

    .count {
      flex: none;
      font-size: var(--docs-text-xs);
    }

    section {
      display: grid;
      gap: 1rem;
    }

    .heading {
      display: flex;
      align-items: baseline;
      gap: 0.625rem;
      padding-block-end: 0.625rem;
      border-block-end: 1px solid var(--docs-border);
      font-size: var(--docs-text-sm);
    }

    h2 {
      font-size: 1.625rem;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
    }

    .empty {
      margin: 0;
      padding: 3rem 1.5rem;
      border: 1px dashed var(--docs-border-strong);
      border-radius: 1rem;
      color: var(--docs-muted-text);
      text-align: center;
      overflow-wrap: anywhere;
    }
  `,
})
export class DocsCatalogueComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly categoryOptions: readonly DocsChipOption[] = [
    { value: 'all', label: 'All', count: catalogueEntries.length },
    ...componentCategories.map(category => ({
      value: categorySlug(category),
      label: category,
      count: entriesInCategory(category).length,
    })),
  ];

  protected readonly category = toSignal(
    this.route.queryParamMap.pipe(map(params => normalizeCategory(params.get('category')))),
    { initialValue: normalizeCategory(this.route.snapshot.queryParamMap.get('category')) },
  );
  protected readonly query = signal('');
  protected readonly groups = computed(() =>
    filterCatalogue(this.query(), categoryFromSlug(this.category()) ?? 'all'),
  );
  protected readonly visibleCount = computed(() =>
    this.groups().reduce((total, group) => total + group.entries.length, 0),
  );

  protected slug(category: ComponentCategory): string {
    return categorySlug(category);
  }

  protected selectCategory(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: value === 'all' ? null : value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}

function categoryFromSlug(slug: string): ComponentCategory | undefined {
  return componentCategories.find(category => categorySlug(category) === slug);
}

function normalizeCategory(value: string | null): string {
  return value && categoryFromSlug(value) ? value : 'all';
}
