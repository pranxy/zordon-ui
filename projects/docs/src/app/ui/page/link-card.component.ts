import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface DocsLinkCard {
  readonly title: string;
  readonly description: string;
  readonly path: string;
}

/** Grid of whole-card links ("Next steps", "Related components"). */
@Component({
  selector: 'docs-link-cards',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (card of cards(); track card.path + card.title) {
        <li>
          <a class="docs-card-link" [routerLink]="card.path">
            <strong>{{ card.title }}</strong>
            <span class="description">{{ card.description }}</span>
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: grid;
      align-content: start;
      gap: 0.25rem;
      block-size: 100%;
      padding: 1.125rem;
      border-radius: var(--docs-radius-lg);
    }

    strong {
      font-size: var(--docs-text-h4);
      font-weight: var(--docs-weight-semibold);
    }

    .description {
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
      line-height: 1.5;
    }
  `,
})
export class DocsLinkCardsComponent {
  readonly cards = input.required<readonly DocsLinkCard[]>();
}
