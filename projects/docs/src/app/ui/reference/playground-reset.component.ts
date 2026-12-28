import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { DocsPlaygroundComponent } from './playground.component';

/** "Reset" action for a playground, placed in its section's heading row (`docsSectionActions`). */
@Component({
  selector: 'docs-playground-reset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" aria-label="Reset playground" (click)="playground()?.reset()">
      Reset
    </button>
  `,
  styles: `
    button {
      min-block-size: 2.25rem;
      padding-inline: 0.75rem;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-sm);
      background: var(--docs-surface);
      color: var(--docs-text);
      font-size: var(--docs-text-sm);
      font-weight: var(--docs-weight-medium);
      cursor: pointer;
    }

    button:hover {
      background: var(--docs-surface-raised);
    }
  `,
})
export class DocsPlaygroundResetComponent {
  readonly playground = input.required<DocsPlaygroundComponent | undefined>();
}
