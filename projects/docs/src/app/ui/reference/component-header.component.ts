import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { componentReference } from '../../content/component-reference';
import { DocsMaturityBadgeComponent } from '../catalogue/maturity-badge.component';
import { DocsCodeComponent } from '../code/code.component';
import { DocsCopyButtonComponent } from '../code/copy-button.component';
import { DocsPageHeaderComponent } from '../page/page-header.component';
import { scrollSpy } from '../services/scroll-spy';

const SECTIONS = [
  { id: 'playground', label: 'Overview' },
  { id: 'examples', label: 'Examples' },
  { id: 'api', label: 'API' },
  { id: 'accessibility', label: 'Accessibility' },
] as const;

/**
 * Top of every component page: name, maturity, selector and daisyUI class, the import statement,
 * upstream links and section tabs. Identity comes from content/component-reference.ts.
 */
@Component({
  selector: 'docs-component-header',
  imports: [
    DocsCodeComponent,
    DocsCopyButtonComponent,
    DocsMaturityBadgeComponent,
    DocsPageHeaderComponent,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let about = reference();
    <docs-page-header [heading]="heading()" [description]="description()">
      <docs-maturity-badge docsPageHeaderBadges [maturity]="about.entry.maturity" />
      <span docsPageHeaderBadges class="pill">{{ about.selector }}</span>
      <span docsPageHeaderBadges class="pill">daisyUI: {{ about.daisyClass }}</span>
      <div class="actions">
        <div class="import">
          <docs-code language="ts" label="Import statement" [code]="importCode()" />
          <docs-copy-button [text]="importCode()" label="Copy import statement" />
        </div>
        <a [href]="about.daisyUrl">
          daisyUI docs
          <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
        <a [href]="about.sourceUrl">
          Source
          <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      </div>
    </docs-page-header>
    <nav aria-label="Sections">
      @for (section of sections; track section.id) {
        <a
          [routerLink]="[]"
          [fragment]="section.id"
          [class.active]="section.id === active()"
          [attr.aria-current]="section.id === active() ? 'location' : null"
          >{{ section.label }}</a
        >
      }
    </nav>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
    }

    .pill {
      padding: 0.125rem 0.625rem;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-pill);
      color: var(--docs-muted-text);
      font-family: var(--docs-font-mono);
      font-size: var(--docs-text-xs);
      overflow-wrap: anywhere;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .import {
      position: relative;
      flex: 1 1 22rem;
      min-inline-size: 0;
      min-block-size: 3rem;
      border-radius: 0.75rem;
      background: var(--docs-code-bg);
      overflow: hidden;
      --docs-code-padding: 0.75rem 5.5rem 0.75rem 1rem;
    }

    docs-copy-button {
      position: absolute;
      inset-block-start: 0.5rem;
      inset-inline-end: 0.5rem;
    }

    .actions > a {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      min-block-size: 3rem;
      padding-inline: 0.875rem;
      border: 1px solid var(--docs-border);
      border-radius: 0.75rem;
      font-size: var(--docs-text-sm);
      font-weight: var(--docs-weight-medium);
    }

    .actions > a:hover {
      border-color: var(--docs-accent);
    }

    .actions .docs-icon {
      inline-size: 0.875rem;
      block-size: 0.875rem;
    }

    nav {
      display: flex;
      gap: 1.5rem;
      overflow-x: auto;
      border-block-end: 1px solid var(--docs-border);
      font-size: 0.9375rem;
      font-weight: var(--docs-weight-medium);
    }

    nav a {
      padding-block: 0.625rem;
      border-block-end: 2px solid transparent;
      color: var(--docs-muted-text);
      white-space: nowrap;
    }

    nav a:hover {
      color: var(--docs-text);
    }

    nav a:focus-visible {
      outline-offset: -2px;
    }

    nav .active {
      border-block-end-color: var(--docs-accent);
      color: var(--docs-text);
    }
  `,
})
export class DocsComponentHeaderComponent {
  /** Catalogue id, e.g. "button". */
  readonly component = input.required<string>();
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly importCode = input.required<string>();

  protected readonly reference = computed(() => componentReference(this.component()));
  protected readonly sections = SECTIONS;
  protected readonly active = scrollSpy(() => SECTIONS.map(section => section.id));
}
