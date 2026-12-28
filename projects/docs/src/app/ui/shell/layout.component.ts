import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DocsLayoutVariant = 'docs' | 'landing' | 'plain';

/**
 * Page frame. `docs` is sidebar · article · table of contents: the table of contents goes below
 * 1100px and the sidebar below 760px, where the header's menu opens it in a drawer. `landing`
 * leaves the page to lay out its own full-width bands; `plain` is one padded column.
 * Project content with the `docsLayoutSidebar` / `docsLayoutToc` attributes.
 */
@Component({
  selector: 'docs-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'variant()', '[class.with-toc]': 'hasToc()' },
  template: `
    @if (variant() === 'docs') {
      <div class="sidebar">
        <div class="rail"><ng-content select="[docsLayoutSidebar]" /></div>
      </div>
    }
    <div class="content">
      <ng-content />
    </div>
    @if (hasToc()) {
      <div class="toc">
        <div class="rail"><ng-content select="[docsLayoutToc]" /></div>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }

    :host(.docs) {
      display: grid;
      grid-template-columns: var(--docs-sidebar) minmax(0, 1fr) auto;
      inline-size: min(100%, var(--docs-container));
      margin-inline: auto;
    }

    :host(.plain) {
      inline-size: min(100%, calc(var(--docs-container) + 2 * clamp(1rem, 4vw, 4rem)));
      margin-inline: auto;
      padding: clamp(2rem, 5vw, 3.5rem) clamp(1rem, 4vw, 4rem);
    }

    .content {
      min-inline-size: 0;
    }

    :host(.docs) .content {
      box-sizing: border-box;
      inline-size: 100%;
      padding: 2.5rem 3rem 6rem;
    }

    :host(.with-toc) .content {
      max-inline-size: calc(var(--docs-content) + 6rem);
    }

    .sidebar {
      border-inline-end: 1px solid var(--docs-border);
    }

    .sidebar .rail {
      position: sticky;
      inset-block-start: var(--docs-header-height);
      box-sizing: border-box;
      max-block-size: calc(100vh - var(--docs-header-height));
      padding: 1.75rem 1rem 3rem 1.25rem;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .toc {
      box-sizing: content-box;
      inline-size: var(--docs-toc);
      padding: 3rem 3rem 3rem 0.5rem;
    }

    .toc .rail {
      position: sticky;
      inset-block-start: calc(var(--docs-header-height) + 2rem);
      max-block-size: calc(100vh - var(--docs-header-height) - 4rem);
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    @media (max-width: 68.75rem) {
      .toc {
        display: none;
      }
    }

    @media (max-width: 47.5rem) {
      :host(.docs) {
        grid-template-columns: minmax(0, 1fr);
      }

      :host(.docs) .content {
        padding: 1.75rem 1rem 4rem;
      }

      .sidebar {
        display: none;
      }

      /* The drawer needs JavaScript; without it the navigation goes above the article. */
      @media (scripting: none) {
        .sidebar {
          display: block;
          border-inline-end: 0;
          border-block-end: 1px solid var(--docs-border);
        }

        .sidebar .rail {
          position: static;
          max-block-size: none;
        }
      }
    }
  `,
})
export class DocsLayoutComponent {
  readonly variant = input<DocsLayoutVariant>('docs');
  readonly hasToc = input(false);
}
