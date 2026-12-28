import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface DocsFeature {
  readonly title: string;
  readonly body: string;
}

/** Joined, bordered grid of short statements (principles, accessibility guarantees). */
@Component({
  selector: 'docs-feature-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (item of items(); track item.title) {
        <li>
          <h3>{{ item.title }}</h3>
          <p>{{ item.body }}</p>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1px;
      margin: 0;
      padding: 0;
      overflow: hidden;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-lg);
      background: var(--docs-border);
      list-style: none;
    }

    li {
      display: grid;
      align-content: start;
      gap: 0.4rem;
      padding: 1.125rem 1.25rem;
      background: var(--docs-surface);
    }

    /* An odd last item fills its row instead of leaving an empty cell. */
    li:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }

    h3 {
      margin: 0;
      font-size: var(--docs-text-h4);
      font-weight: var(--docs-weight-semibold);
    }

    p {
      margin: 0;
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
      line-height: 1.55;
    }

    @media (max-width: 48rem) {
      ul {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class DocsFeatureGridComponent {
  readonly items = input.required<readonly DocsFeature[]>();
}
