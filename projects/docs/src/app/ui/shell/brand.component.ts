import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Logo mark + wordmark linking home. */
@Component({
  selector: 'docs-brand',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'size-' + size()" },
  template: `
    <a routerLink="/" [attr.aria-label]="label()">
      <span class="mark" aria-hidden="true">Z</span>
      <span>Zordon UI</span>
    </a>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    a {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      color: var(--docs-text);
      font-family: var(--docs-font-heading);
      font-size: 1.3125rem;
      font-weight: var(--docs-weight-bold);
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .mark {
      display: grid;
      place-items: center;
      inline-size: 2.125rem;
      block-size: 2.125rem;
      border-radius: var(--docs-radius-md);
      background: var(--docs-accent-fill);
      color: var(--docs-accent-text);
      font-size: 1.125rem;
      letter-spacing: 0;
    }

    :host(.size-sm) a {
      gap: 0.5rem;
      font-size: 1.125rem;
    }

    :host(.size-sm) .mark {
      inline-size: 1.5rem;
      block-size: 1.5rem;
      border-radius: var(--docs-radius-sm);
      font-size: 0.75rem;
    }
  `,
})
export class DocsBrandComponent {
  readonly size = input<'sm' | 'md'>('md');
  readonly label = input('Zordon UI home');
}
