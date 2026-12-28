import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ZdBreadcrumbs, type ZdBreadcrumbItem } from '@pranxy/zordon-ui/breadcrumbs';

export interface DocsBreadcrumb {
  readonly label: string;
  /** Omit for the current page. */
  readonly path?: string;
  /** Section of `path`. */
  readonly fragment?: string;
}

/** The site trail, rendered by Zordon's own Breadcrumbs. A trail of one says nothing, so it is hidden. */
@Component({
  selector: 'docs-breadcrumbs',
  imports: [ZdBreadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (trail().length > 1) {
      <zd-breadcrumbs label="Breadcrumb" separator="/" [items]="trail()" />
    }
  `,
  styles: `
    zd-breadcrumbs {
      display: block;
      /* Its links are 44px tall; pull the space around the text back in. */
      margin-block: -1.25rem 0.5rem;
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
    }
  `,
})
export class DocsBreadcrumbsComponent {
  readonly items = input.required<readonly DocsBreadcrumb[]>();

  protected readonly trail = computed<readonly ZdBreadcrumbItem[]>(() =>
    this.items().map((item, index) => ({
      id: `${index}-${item.path ?? 'current'}`,
      label: item.label,
      routerLink: item.path,
      fragment: item.fragment,
    })),
  );
}
