import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DocsBrandComponent } from './brand.component';

/** Landing-page footer. Article pages end with docs-pager instead. */
@Component({
  selector: 'docs-footer',
  imports: [DocsBrandComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer>
      <div class="identity">
        <docs-brand size="sm" label="Zordon UI, back to top" />
        <p>
          Angular components for daisyUI, written in TypeScript. MIT license. daisyUI is a separate
          open source project.
        </p>
      </div>
      <nav aria-label="Footer">
        <div>
          <h2>Docs</h2>
          <a routerLink="/docs/installation">Installation</a>
          <a routerLink="/docs/themes">Themes</a>
          <a routerLink="/docs/tokens">Design tokens</a>
        </div>
        <div>
          <h2>Components</h2>
          <a routerLink="/components">All components</a>
          <a routerLink="/components/button">Button</a>
          <a routerLink="/guides/styling-and-theming">Styling and theming</a>
        </div>
        <div>
          <h2>Project</h2>
          <a href="https://github.com/pranxy/zordon-ui">GitHub</a>
          <a href="https://github.com/pranxy/zordon-ui/blob/master/projects/components/CHANGELOG.md"
            >Changelog</a
          >
          <a href="https://daisyui.com">daisyUI</a>
        </div>
      </nav>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      padding-inline: var(--docs-gutter);
      border-block-start: 1px solid var(--docs-border);
      background: var(--docs-surface-raised);
    }

    footer {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      gap: 2rem;
      inline-size: min(100%, var(--docs-container-landing));
      margin-inline: auto;
      padding-block: 3rem;
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
    }

    .identity {
      display: grid;
      align-content: start;
      gap: 0.625rem;
    }

    p {
      max-inline-size: 22rem;
      margin: 0;
    }

    nav {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(8.75rem, 1fr));
      gap: 2rem;
    }

    nav > div {
      display: grid;
      align-content: start;
      gap: 0.5rem;
    }

    h2 {
      margin: 0;
      color: var(--docs-text);
      font-family: inherit;
      font-size: inherit;
      font-weight: var(--docs-weight-semibold);
    }

    nav a {
      color: var(--docs-muted-text);
    }

    nav a:hover {
      color: var(--docs-text);
    }

    @media (max-width: 47.5rem) {
      footer {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class DocsFooterComponent {}
