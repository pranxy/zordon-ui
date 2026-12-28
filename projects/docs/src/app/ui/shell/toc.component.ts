import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { scrollSpy } from '../services/scroll-spy';

export interface DocsTocItem {
  readonly id: string;
  readonly label: string;
  /** 2 = nested under the previous level-1 item. */
  readonly level?: 1 | 2;
}

/** Sticky "On this page" navigation that follows the section being read. */
@Component({
  selector: 'docs-toc',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="On this page">
      <p class="docs-eyebrow" aria-hidden="true">On this page</p>
      <ul>
        @for (item of items(); track item.id) {
          <li>
            <a
              [class.nested]="item.level === 2"
              [class.active]="item.id === activeId()"
              [attr.aria-current]="item.id === activeId() ? 'location' : null"
              [routerLink]="pagePath()"
              [fragment]="item.id"
              >{{ item.label }}</a
            >
          </li>
        }
      </ul>
    </nav>
  `,
  styles: `
    :host {
      display: block;
    }

    .docs-eyebrow {
      margin-block-end: 0.5rem;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: block;
      padding: 0.3125rem 0 0.3125rem 0.875rem;
      border-inline-start: 1px solid var(--docs-border);
      color: var(--docs-muted-text);
      font-size: var(--docs-text-xs);
      line-height: 1.5;
    }

    a:hover {
      color: var(--docs-text);
    }

    a.nested {
      padding-inline-start: 1.625rem;
    }

    a.active {
      border-inline-start: 2px solid var(--docs-accent-strong);
      color: var(--docs-accent-strong);
      font-weight: var(--docs-weight-semibold);
    }
  `,
})
export class DocsTocComponent {
  readonly items = input.required<readonly DocsTocItem[]>();
  /** Current page path; fragments are resolved against it. */
  readonly pagePath = input.required<string>();

  protected readonly activeId = scrollSpy(() => this.items().map(item => item.id));
}
