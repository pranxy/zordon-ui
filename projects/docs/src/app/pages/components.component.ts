import { ChangeDetectionStrategy, Component } from '@angular/core';

import { DocsCatalogueComponent, DocsPageHeaderComponent } from '../ui';

@Component({
  selector: 'docs-components-page',
  imports: [DocsCatalogueComponent, DocsPageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="docs-prose" aria-labelledby="page-title">
      <docs-page-header
        heading="Components"
        description="daisyUI’s components as standalone Angular components and directives. Each page has a live playground, examples, the full API and accessibility notes."
      />
      <docs-catalogue />
    </article>
  `,
  styles: `
    .docs-prose {
      max-inline-size: none;
    }

    docs-page-header {
      max-inline-size: var(--docs-measure);
    }
  `,
})
export class ComponentsPageComponent {}
