import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DocsCalloutVariant = 'info' | 'warning' | 'empty';

/**
 * Highlighted aside.
 * - `info`: requirements, maturity and policy notes
 * - `warning`: something that breaks when it is skipped
 * - `empty`: dashed outline for "nothing here" statements
 */
@Component({
  selector: 'docs-callout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'role': 'note', '[class]': 'variant()' },
  template: `
    @switch (variant()) {
      @case ('info') {
        <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      }
      @case ('warning') {
        <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3 2 20h20L12 3ZM12 10v4M12 17h.01" />
        </svg>
      }
    }
    <div class="body"><ng-content /></div>
  `,
  styles: `
    :host {
      --tone: var(--docs-border-strong);
      display: flex;
      gap: 0.875rem;
      padding: 1rem 1.125rem;
      border: 1px solid color-mix(in oklab, var(--tone) 45%, var(--docs-surface));
      border-radius: var(--docs-radius-lg);
      background: color-mix(in oklab, var(--tone) 10%, var(--docs-surface));
      font-size: 0.9375rem;
      line-height: 1.6;
    }

    :host(.info) {
      --tone: var(--color-info);
    }

    :host(.warning) {
      --tone: var(--color-warning);
    }

    :host(.empty) {
      border: 1px dashed var(--docs-border-strong);
      background: transparent;
      color: var(--docs-muted-text);
    }

    .docs-icon {
      inline-size: 1.25rem;
      block-size: 1.25rem;
      margin-block-start: 0.125rem;
    }

    .body {
      flex: 1;
      min-inline-size: 0;
    }
  `,
})
export class DocsCalloutComponent {
  readonly variant = input<DocsCalloutVariant>('info');
}
