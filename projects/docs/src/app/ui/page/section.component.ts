import { ChangeDetectionStrategy, Component, computed, contentChild, input } from '@angular/core';

import { DocsExampleComponent } from '../code/example.component';

/**
 * A top-level article section (`h2`) or sub-section (`level="3"`) with an optional intro.
 * The `id` is the anchor used by the page's table of contents. It belongs on the heading only,
 * so the static attribute Angular would otherwise leave on the host is removed.
 *
 * A sub-section that holds a `docs-example` is drawn as one card: heading, preview, code.
 */
@Component({
  selector: 'docs-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'level-' + level()", '[class.card]': 'card()', '[attr.id]': 'null' },
  template: `
    <section [attr.aria-labelledby]="id()">
      <div class="intro">
        @if (level() === '2') {
          <div class="heading">
            <h2 [id]="id()">{{ heading() }}</h2>
            <ng-content select="[docsSectionActions]" />
          </div>
        } @else {
          <h3 [id]="id()">{{ heading() }}</h3>
        }
        @if (description()) {
          <p class="docs-lead">{{ description() }}</p>
        }
        <ng-content select="[docsSectionIntro]" />
      </div>
      <ng-content />
    </section>
  `,
  styles: `
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1.125rem;
      min-inline-size: 0;
    }

    :host(.level-3) section {
      gap: 0.75rem;
    }

    .intro {
      display: grid;
      gap: 0.375rem;
    }

    .heading {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    :host(.card) section {
      --docs-example-border: 0;
      --docs-example-radius: 0;
      gap: 0;
      overflow: hidden;
      border: 1px solid var(--docs-border);
      border-radius: 1rem;
    }

    :host(.card) .intro {
      gap: 0;
      padding: 0.875rem 1.25rem;
      border-block-end: 1px solid var(--docs-border);
    }

    :host(.card) h3 {
      font-size: 1rem;
    }

    :host(.card) .docs-lead {
      font-size: var(--docs-text-sm);
      line-height: 1.5;
    }

    h2,
    h3 {
      margin: 0;
    }

    h2 {
      font-size: var(--docs-text-h2);
      font-weight: var(--docs-weight-bold);
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    h3 {
      font-size: var(--docs-text-h3);
      font-weight: var(--docs-weight-semibold);
    }
  `,
})
export class DocsSectionComponent {
  readonly id = input.required<string>();
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly level = input<'2' | '3'>('2');

  private readonly example = contentChild(DocsExampleComponent);
  protected readonly card = computed(() => this.level() === '3' && !!this.example());
}
