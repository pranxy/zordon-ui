import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ZdDrawer, ZdDrawerPanel } from '@pranxy/zordon-ui/drawer';

import { DocsSideNavComponent, type DocsSideNavGroup } from './side-nav.component';

/** The sidebar on phones, in Zordon's own Drawer: focus trap, Escape, backdrop, focus return. */
@Component({
  selector: 'docs-nav-drawer',
  imports: [DocsSideNavComponent, ZdDrawer, ZdDrawerPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <zd-drawer label="Menu" [width]="300" [(open)]="open">
      <ng-template zdDrawerPanel let-close>
        <div class="heading">
          <p>Menu</p>
          <button type="button" class="docs-icon-button" aria-label="Close menu" (click)="close()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <docs-side-nav [groups]="groups()" (click)="closeAfterLink($event)" />
      </ng-template>
    </zd-drawer>
  `,
  styles: `
    .heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0 1rem 0.75rem;
    }

    p {
      margin: 0;
      font-family: var(--docs-font-heading);
      font-size: 1.25rem;
      font-weight: var(--docs-weight-semibold);
    }
  `,
})
export class DocsNavDrawerComponent {
  readonly groups = input.required<readonly DocsSideNavGroup[]>();
  readonly open = model(false);

  protected closeAfterLink(event: Event): void {
    if ((event.target as Element).closest('a')) this.open.set(false);
  }
}
