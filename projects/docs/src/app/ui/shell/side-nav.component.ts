import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { DocsNavLinkDirective } from './nav-link.directive';

export interface DocsSideNavItem {
  readonly label: string;
  /** Internal page. An item without a path, href or children renders as plain text. */
  readonly path?: string;
  /** Section of `path`. Links to a section are never marked as the current page. */
  readonly fragment?: string;
  /** External page. */
  readonly href?: string;
  /** Expanded sub-list, shown under the label. */
  readonly children?: readonly DocsSideNavItem[];
}

export interface DocsSideNavGroup {
  readonly label: string;
  readonly items: readonly DocsSideNavItem[];
}

/** Grouped documentation navigation, used by the sidebar and by the phone drawer. */
@Component({
  selector: 'docs-side-nav',
  imports: [DocsNavLinkDirective, NgTemplateOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav [attr.aria-label]="label()">
      @for (group of groups(); track group.label) {
        <div class="group">
          <p class="docs-eyebrow">{{ group.label }}</p>
          <ul>
            @for (item of group.items; track item.label) {
              <li>
                <ng-container
                  [ngTemplateOutlet]="link"
                  [ngTemplateOutletContext]="{ $implicit: item }"
                />
                @if (item.children; as children) {
                  <ul class="children">
                    @for (child of children; track child.label) {
                      <li>
                        <ng-container
                          [ngTemplateOutlet]="link"
                          [ngTemplateOutletContext]="{ $implicit: child }"
                        />
                      </li>
                    }
                  </ul>
                }
              </li>
            }
          </ul>
        </div>
      }
    </nav>

    <ng-template #link let-item>
      @if (item.href) {
        <a docsNavLink [href]="item.href">{{ item.label }}</a>
      } @else if (item.path && item.fragment) {
        <a docsNavLink [routerLink]="item.path" [fragment]="item.fragment">{{ item.label }}</a>
      } @else if (item.path) {
        <a
          docsNavLink
          [routerLink]="item.path"
          routerLinkActive="active"
          [routerLinkActiveOptions]="exactPath"
          ariaCurrentWhenActive="page"
          >{{ item.label }}</a
        >
      } @else {
        <span class="text" [class.expanded]="item.children">{{ item.label }}</span>
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
    }

    nav {
      display: grid;
      gap: 1.5rem;
    }

    .docs-eyebrow {
      padding: 0 0.75rem 0.375rem;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .children {
      margin-inline-start: 0.75rem;
      padding-inline-start: 0.5rem;
      border-inline-start: 1px solid var(--docs-border);
    }

    .text {
      display: block;
      padding: 0.4375rem 0.75rem;
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
    }

    .expanded {
      color: var(--docs-text);
      font-weight: var(--docs-weight-semibold);
    }
  `,
})
export class DocsSideNavComponent {
  readonly label = input('Docs');
  readonly groups = input.required<readonly DocsSideNavGroup[]>();

  /** Match the page whatever its query string or fragment is. */
  protected readonly exactPath = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  } as const;
}
