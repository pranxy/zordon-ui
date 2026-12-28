import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { DocsNavLinkDirective } from './nav-link.directive';

export interface DocsNavItem {
  readonly label: string;
  readonly path: string;
}

/** Header navigation. Hidden below 760px, where the header's menu button takes over. */
@Component({
  selector: 'docs-primary-nav',
  imports: [DocsNavLinkDirective, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Main">
      @for (item of items(); track item.path) {
        <a
          docsNavLink="primary"
          [routerLink]="item.path"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
          >{{ item.label }}</a
        >
      }
    </nav>
  `,
  styles: `
    nav {
      display: flex;
      gap: 0.125rem;
    }

    @media (max-width: 47.5rem) {
      :host {
        display: none;
      }
    }
  `,
})
export class DocsPrimaryNavComponent {
  readonly items = input.required<readonly DocsNavItem[]>();
}
