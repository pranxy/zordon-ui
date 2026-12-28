import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The page's only h1 and its lead. Project badges with `docsPageHeaderBadges`. */
@Component({
  selector: 'docs-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <div class="title">
        <h1 id="page-title">{{ heading() }}</h1>
        <ng-content select="[docsPageHeaderBadges]" />
      </div>
      <p class="lead">
        {{ description() }}
        <ng-content select="[docsPageHeaderLead]" />
      </p>
      <ng-content />
    </header>
  `,
  styles: `
    header {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1rem;
    }

    .title {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.625rem 0.875rem;
    }

    h1 {
      margin: 0;
      font-size: var(--docs-text-h1);
      font-weight: var(--docs-weight-bold);
      line-height: 1.05;
      letter-spacing: -0.02em;
    }

    .lead {
      margin: 0;
      color: var(--docs-muted-text);
      font-size: var(--docs-text-lead);
      line-height: 1.55;
    }
  `,
})
export class DocsPageHeaderComponent {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
