import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { ComponentCategory } from '../../content/component-catalogue';

/** Small decorative sketch that tells the seven component categories apart. */
@Component({
  selector: 'docs-category-glyph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 64 64">
      @switch (category()) {
        @case ('Actions') {
          <rect class="primary" x="12" y="17" width="40" height="16" rx="5" />
          <rect class="primary-line" x="18.75" y="38.75" width="26.5" height="7.5" rx="3.5" />
        }
        @case ('Data display') {
          <circle class="secondary" cx="19" cy="25" r="7" />
          <rect class="muted" x="31" y="22.5" width="21" height="5" rx="2.5" />
          <rect class="base" x="12" y="37" width="40" height="5" rx="2.5" />
          <rect class="base" x="12" y="47" width="40" height="5" rx="2.5" />
        }
        @case ('Navigation') {
          <rect class="primary" x="11" y="18" width="12" height="5" rx="2.5" />
          <rect class="base" x="27" y="18" width="12" height="5" rx="2.5" />
          <rect class="base" x="43" y="18" width="12" height="5" rx="2.5" />
          <rect class="base" x="11" y="28" width="42" height="2" />
          <rect class="base" x="11" y="35" width="42" height="14" rx="4" />
        }
        @case ('Feedback') {
          <rect class="success" x="11" y="19" width="42" height="14" rx="4" />
          <circle class="surface" cx="18" cy="26" r="3.5" />
          <rect class="base" x="11" y="39" width="42" height="6" rx="3" />
          <rect class="accent" x="11" y="39" width="25" height="6" rx="3" />
        }
        @case ('Data input') {
          <rect class="muted-line" x="11.75" y="17.75" width="40.5" height="12.5" rx="3.5" />
          <rect class="primary" x="16" y="20.5" width="1.5" height="7" />
          <rect class="primary" x="12" y="36" width="22" height="12" rx="6" />
          <circle class="surface" cx="28" cy="42" r="4" />
        }
        @case ('Layout') {
          <rect class="primary" x="12" y="14" width="18" height="16" rx="3" />
          <rect class="base" x="34" y="14" width="18" height="16" rx="3" />
          <rect class="base" x="12" y="34" width="18" height="16" rx="3" />
          <rect class="base" x="34" y="34" width="18" height="16" rx="3" />
        }
        @case ('Mockups') {
          <rect class="muted-line" x="10.75" y="15.75" width="42.5" height="32.5" rx="4.5" />
          <rect class="muted" x="10.75" y="24" width="42.5" height="1.5" />
          <circle class="secondary" cx="16.5" cy="20" r="2" />
          <circle class="accent" cx="22.5" cy="20" r="2" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
      flex: none;
      inline-size: 4rem;
      block-size: 4rem;
      border-radius: var(--docs-radius-md);
      background: var(--docs-surface-raised);
    }

    svg {
      display: block;
      fill: none;
      stroke-width: 1.5;
    }

    .primary {
      fill: var(--color-primary);
    }

    .primary-line {
      stroke: var(--color-primary);
    }

    .secondary {
      fill: var(--color-secondary);
    }

    .accent {
      fill: var(--color-accent);
    }

    .success {
      fill: var(--color-success);
    }

    .base {
      fill: var(--color-base-300);
    }

    .surface {
      fill: var(--color-base-100);
    }

    .muted {
      fill: var(--docs-muted-text);
    }

    .muted-line {
      stroke: var(--docs-muted-text);
    }
  `,
})
export class DocsCategoryGlyphComponent {
  readonly category = input.required<ComponentCategory>();
}
