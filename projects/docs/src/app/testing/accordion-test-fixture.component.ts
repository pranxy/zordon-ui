import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ZdAccordion, ZdAccordionContent, ZdAccordionItem } from '@pranxy/zordon-ui/accordion';
import { ZdCollapse, ZdCollapseTitle, ZdCollapseContent } from '@pranxy/zordon-ui/collapse';
@Component({
  selector: 'docs-accordion-daisy-styles',
  template: '',
  styleUrl: './accordion-daisy-fixture.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AccordionDaisyStyles {}
@Component({
  selector: 'docs-accordion-indicator-styles',
  template: '',
  styleUrls: ['./accordion-indicators-fixture.css', '../pages/styles/accordion-utilities.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AccordionIndicatorStyles {}
@Component({
  selector: 'docs-accordion-test-fixture',
  imports: [
    ZdAccordion,
    ZdAccordionContent,
    ZdAccordionItem,
    AccordionDaisyStyles,
    AccordionIndicatorStyles,
    ZdCollapse,
    ZdCollapseTitle,
    ZdCollapseContent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './accordion-fixture.css',
  template: `<docs-accordion-daisy-styles /><docs-accordion-indicator-styles />
    <main data-testid="accordion-fixture" [dir]="direction()">
      <h1>Accordion</h1>
      <p>Account settings and native disclosure alternatives.</p>
      <div class="controls">
        <button type="button" (click)="multi.set(!multi())">Toggle multiple</button>
        <button type="button" (click)="preserve.set(!preserve())">Toggle preservation</button>
        <button type="button" (click)="group.expandAll()">Expand all</button>
        <button type="button" (click)="group.collapseAll()">Collapse all</button>
        <button type="button" (click)="direction.set(direction() === 'ltr' ? 'rtl' : 'ltr')">
          Toggle direction
        </button>
        <button type="button" (click)="disabled.set(!disabled())">Toggle group disabled</button>
        <a href="#billing" (click)="billing.expand()">Open billing link</a>
      </div>
      <zd-accordion
        #group="zdAccordion"
        [headingLevel]="2"
        [multiExpandable]="multi()"
        [disabled]="disabled()"
        [softDisabled]="false"
        wrap
        aria-label="Account settings"
      >
        <zd-accordion-item heading="Profile" [(expanded)]="profile">
          <p>Manage your public profile.</p>
          <label>Profile name<input aria-label="Profile name" value="Morgan" /></label>
          <zd-accordion indicator="none" aria-label="Nested options">
            <zd-accordion-item heading="Nested option"><p>Nested content</p></zd-accordion-item>
            <zd-accordion-item heading="Second nested option">
              <ng-template zdAccordionContent><p>Lazy nested content</p></ng-template>
            </zd-accordion-item>
          </zd-accordion>
        </zd-accordion-item>
        <zd-accordion-item
          #billing="zdAccordionItem"
          id="billing"
          heading="Billing"
          [preserveContent]="preserve()"
        >
          <ng-template zdAccordionContent
            ><p>Review payment preferences.</p>
            <label>Invoice note<input aria-label="Invoice note" /></label
          ></ng-template>
        </zd-accordion-item>
        <zd-accordion-item heading="Locked settings" disabled>Unavailable</zd-accordion-item>
        <zd-accordion-item>
          <span zdAccordionHeading>More <em>information</em></span>
          <p>Projected heading content.</p>
        </zd-accordion-item>
      </zd-accordion>
      <h2>Saved cards</h2>
      <zd-accordion aria-label="Saved cards">
        <zd-accordion-item heading="Card ending 1111"><p>Expires 01/27</p></zd-accordion-item>
        <zd-accordion-item heading="Card ending 4242" [expanded]="true">
          <div zdAccordionActions>
            <button type="button" (click)="edits.set(edits() + 1)">Edit</button>
          </div>
          <p>Expires 04/28. Edited {{ edits() }} times.</p>
        </zd-accordion-item>
        <zd-accordion-item
          heading="Card ending 9999"
          [expanded]="true"
          class="border-2 border-primary"
          [classes]="{ heading: 'bg-primary/10 font-normal', content: 'pt-3 pb-6' }"
        >
          <p>Expires 09/29</p>
        </zd-accordion-item>
      </zd-accordion>
      <h2>Shipping questions</h2>
      <zd-accordion
        indicator="plus"
        variant="separated"
        [multiExpandable]="false"
        aria-label="Shipping questions"
      >
        <zd-accordion-item heading="Returns"
          ><p>Return any item within 30 days.</p></zd-accordion-item
        >
        <zd-accordion-item heading="Delivery"
          ><p>Orders ship in two working days.</p></zd-accordion-item
        >
      </zd-accordion>
      <h2>Native details</h2>
      <section aria-label="Native details">
        <details zdCollapse name="native-account" indicator="arrow" open>
          <summary zdCollapseTitle>Native first</summary>
          <div zdCollapseContent>First details body.</div>
        </details>
        <details zdCollapse name="native-account" indicator="plus">
          <summary zdCollapseTitle>Native second</summary>
          <div zdCollapseContent>Second details body.</div>
        </details>
      </section>
      <h2>Native radio selection</h2>
      <section aria-label="Native radio selection">
        <div zdCollapse class="native-radio">
          <input type="radio" name="native-choice" aria-label="Radio first" checked />
          <div zdCollapseTitle>Radio first</div>
          <div zdCollapseContent>First radio body.</div>
        </div>
        <div zdCollapse class="native-radio">
          <input type="radio" name="native-choice" aria-label="Radio second" />
          <div zdCollapseTitle>Radio second</div>
          <div zdCollapseContent>Second radio body.</div>
        </div>
      </section>
    </main>`,
})
export class AccordionTestFixtureComponent {
  readonly multi = signal(false);
  readonly preserve = signal(false);
  readonly disabled = signal(false);
  readonly profile = signal(true);
  readonly edits = signal(0);
  readonly direction = signal<'ltr' | 'rtl'>('ltr');
  readonly billing = viewChild.required<ZdAccordionItem>('billing');
  private readonly document = inject(DOCUMENT);
  constructor() {
    afterNextRender(() => {
      if (this.document.location.hash === '#billing') this.billing().expand();
    });
  }
}
