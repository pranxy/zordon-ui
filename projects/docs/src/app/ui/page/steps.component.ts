import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Numbered vertical procedure with a connecting rail. Children are `docs-step` elements. */
@Component({
  selector: 'docs-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'list' },
  template: `<ng-content />`,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      counter-reset: docs-step;
    }
  `,
})
export class DocsStepsComponent {}

/** One step: numbered marker, heading, description and projected content (usually code). */
@Component({
  selector: 'docs-step',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'role': 'listitem', '[attr.id]': 'null' },
  template: `
    <span class="marker" aria-hidden="true"></span>
    <div class="content">
      <h2 [id]="id()">{{ heading() }}</h2>
      <p class="docs-lead"><ng-content select="[docsStepLead]" /></p>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 2rem minmax(0, 1fr);
      column-gap: 1.25rem;
      counter-increment: docs-step;
    }

    .marker {
      display: grid;
      grid-template-rows: 2rem 1fr;
      justify-items: center;
      font-size: var(--docs-text-sm);
      font-weight: var(--docs-weight-semibold);
    }

    .marker::before {
      content: counter(docs-step);
      display: grid;
      place-items: center;
      inline-size: 2rem;
      border-radius: 50%;
      background: var(--docs-accent-fill);
      color: var(--docs-accent-text);
    }

    .marker::after {
      content: '';
      inline-size: 2px;
      margin-block: 0.375rem;
      background: var(--docs-border);
    }

    .content {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      gap: 0.75rem;
      min-inline-size: 0;
      padding-block-end: 2.5rem;
    }

    :host(:last-child) .marker::after {
      content: none;
    }

    :host(:last-child) .content {
      padding-block-end: 0;
    }

    h2 {
      margin: 0.125rem 0 0;
      font-size: 1.5rem;
      font-weight: var(--docs-weight-semibold);
      line-height: 1.3;
    }

    @media (max-width: 47.5rem) {
      :host {
        column-gap: 0.875rem;
      }
    }
  `,
})
export class DocsStepComponent {
  readonly id = input.required<string>();
  readonly heading = input.required<string>();
}
