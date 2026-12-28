import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface DocsPagerLink {
  readonly label: string;
  readonly path: string;
}

/** End of an article: the source link, then the previous and next page in sidebar order. */
@Component({
  selector: 'docs-pager',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (editUrl(); as url) {
      <a class="edit" [href]="url">Edit this page</a>
    }
    @if (previous() || next()) {
      <nav aria-label="Page navigation">
        @if (previous(); as link) {
          <a class="page" [routerLink]="link.path">
            <span class="direction">Previous</span>
            <span><span aria-hidden="true">← </span>{{ link.label }}</span>
          </a>
        }
        @if (next(); as link) {
          <a class="page next" [routerLink]="link.path">
            <span class="direction">Next</span>
            <span>{{ link.label }}<span aria-hidden="true"> →</span></span>
          </a>
        }
      </nav>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-block-start: 3rem;
      padding-block-start: 1.5rem;
      border-block-start: 1px solid var(--docs-border);
      font-size: var(--docs-text-sm);
    }

    .edit {
      color: var(--docs-muted-text);
      text-decoration: underline;
    }

    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-inline-start: auto;
    }

    .page {
      display: grid;
      padding: 0.625rem 1rem;
      border: 1px solid var(--docs-border);
      border-radius: 0.75rem;
      color: var(--docs-text);
      transition: border-color var(--docs-duration) var(--docs-ease);
    }

    .page:hover {
      border-color: var(--docs-accent);
    }

    .next {
      justify-items: end;
    }

    .direction {
      color: var(--docs-muted-text);
      font-size: 0.75rem;
    }
  `,
})
export class DocsPagerComponent {
  readonly previous = input<DocsPagerLink>();
  readonly next = input<DocsPagerLink>();
  readonly editUrl = input<string>();
}
