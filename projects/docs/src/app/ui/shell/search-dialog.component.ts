import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injectable,
  linkedSignal,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ZdModal, type ZdModalOptions } from '@pranxy/zordon-ui/modal';

import {
  searchDocs,
  searchEntries,
  type DocsSearchEntry,
  type DocsSearchKind,
} from '../../content/search';

/** Built once, the first time the dialog loads. */
@Injectable({ providedIn: 'root' })
class DocsSearchIndex {
  readonly entries = searchEntries();
}

const icons: Record<Exclude<DocsSearchKind, 'Components'>, string> = {
  Guides: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
  API: 'm16 18 6-6-6-6M8 6l-6 6 6 6',
};

/**
 * Search over components, guides and inputs, in Zordon's own Modal: it traps focus, closes on
 * Escape or the backdrop, and returns focus to whatever opened it. The field is a combobox: focus
 * stays in it while the arrow keys move through the results.
 */
@Component({
  selector: 'docs-search-dialog',
  imports: [RouterLink, ZdModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template
      zdModal
      [open]="isOpen()"
      [options]="options"
      (openChange)="isOpen.set($event)"
      (closed)="query.set('')"
    >
      <div class="search">
        <div class="field">
          <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            role="combobox"
            aria-label="Search docs"
            aria-autocomplete="list"
            aria-controls="docs-search-results"
            [attr.aria-expanded]="count() > 0"
            [attr.aria-activedescendant]="count() > 0 ? 'docs-search-' + active() : null"
            autocomplete="off"
            spellcheck="false"
            placeholder="Search components, guides and API"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            (keydown)="navigate($event)"
          />
          <button type="button" class="key" aria-label="Close search" (click)="isOpen.set(false)">
            esc
          </button>
        </div>

        <div class="results" id="docs-search-results" role="listbox" aria-label="Search results">
          @for (group of groups(); track group.kind) {
            <div role="group" [attr.aria-labelledby]="'docs-search-' + group.kind">
              <div class="kind" [id]="'docs-search-' + group.kind">{{ group.kind }}</div>
              @for (result of group.results; track result.index) {
                <a
                  role="option"
                  tabindex="-1"
                  [id]="'docs-search-' + result.index"
                  [class.active]="result.index === active()"
                  [attr.aria-selected]="result.index === active()"
                  [routerLink]="result.entry.path"
                  [fragment]="result.entry.fragment"
                  (mousemove)="active.set(result.index)"
                  (click)="isOpen.set(false)"
                >
                  <span class="tile" aria-hidden="true">
                    <svg class="docs-icon" viewBox="0 0 24 24">
                      @if (group.kind === 'Components') {
                        <rect x="3" y="3" width="7" height="7" rx="1.5" />
                        <rect x="14" y="3" width="7" height="7" rx="1.5" />
                        <rect x="3" y="14" width="7" height="7" rx="1.5" />
                        <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      } @else {
                        <path [attr.d]="icons[group.kind]" />
                      }
                    </svg>
                  </span>
                  <span class="text">
                    <span class="title">{{ result.entry.title }}</span>
                    <span class="detail">{{ result.entry.detail }}</span>
                  </span>
                  @if (result.index === active()) {
                    <span class="key" aria-hidden="true">↵</span>
                  }
                </a>
              }
            </div>
          }
        </div>
        @if (count() === 0) {
          <p class="empty">No results for “{{ query().trim() }}”.</p>
        }

        <div class="footer">
          <span class="hint" aria-hidden="true">
            <span class="key">↑</span><span class="key">↓</span> to navigate
          </span>
          <span class="hint" aria-hidden="true"><span class="key">↵</span> to open</span>
          <span class="hint" aria-hidden="true"><span class="key">esc</span> to close</span>
          <span class="count" role="status">
            {{ count() === 1 ? '1 result' : count() + ' results' }}
          </span>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './search-dialog.component.css',
})
export class DocsSearchDialogComponent {
  private readonly router = inject(Router);
  private readonly index = inject(DocsSearchIndex);

  protected readonly icons = icons;
  /** The dialog's own box is restyled in styles/primitives.css through this class. */
  protected readonly options: ZdModalOptions = {
    label: 'Search docs',
    placement: 'top',
    panelClass: 'docs-search-pane',
  };
  protected readonly isOpen = signal(false);
  protected readonly query = signal('');

  protected readonly groups = computed(() => {
    let index = 0;
    return searchDocs(this.query(), this.index.entries).map(group => ({
      kind: group.kind,
      results: group.entries.map(entry => ({ entry, index: index++ })),
    }));
  });
  private readonly results = computed(() =>
    this.groups().flatMap(group => group.results.map(result => result.entry)),
  );
  protected readonly count = computed(() => this.results().length);
  /** The result Enter opens; back to the first one whenever the results change. */
  protected readonly active = linkedSignal({
    source: () => this.results(),
    computation: (): number => 0,
  });

  /** The invoker gets focus back from Modal, which remembers the element focused on opening. */
  open(invoker: EventTarget | null): void {
    if (this.isOpen()) return;
    if (invoker instanceof HTMLElement) invoker.focus();
    this.query.set('');
    this.isOpen.set(true);
  }

  protected navigate(event: KeyboardEvent): void {
    if (event.isComposing) return;
    const count = this.count();
    if (event.key === 'Enter') {
      event.preventDefault();
      const entry = this.results()[this.active()];
      if (entry) this.follow(entry);
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step === 0 || count === 0) return;
    event.preventDefault();
    this.active.update(index => (index + step + count) % count);
    const field = event.target as HTMLElement;
    field.ownerDocument
      .getElementById(`docs-search-${this.active()}`)
      ?.scrollIntoView({ block: 'nearest' });
  }

  private follow(entry: DocsSearchEntry): void {
    this.isOpen.set(false);
    void this.router.navigate([entry.path], { fragment: entry.fragment });
  }
}
