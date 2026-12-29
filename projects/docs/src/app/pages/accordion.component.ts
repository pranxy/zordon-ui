import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ZdAccordion,
  ZdAccordionContent,
  ZdAccordionItem,
  type ZdAccordionIndicator,
  type ZdAccordionVariant,
} from '@pranxy/zordon-ui/accordion';
import { ZdBadge } from '@pranxy/zordon-ui/badge';
import { ZdButton } from '@pranxy/zordon-ui/button';

import {
  accordionHeaderCode,
  accordionPlaygroundControls,
  accordionPlaygroundSnippet,
  accordionReference,
  controlledFiles,
  lazyCode,
  stylingCode,
} from '../content/accordion.content';
import {
  DocsExampleComponent,
  DocsPlaygroundComponent,
  DocsPlaygroundPreviewDirective,
  DocsReferencePageComponent,
  DocsSectionComponent,
  type PlaygroundValues,
} from '../ui';

/** Accordion items use daisyUI's collapse classes; reuse the Collapse page stylesheet. */
@Component({
  selector: 'docs-accordion-daisy-styles',
  template: '',
  styleUrls: [
    './styles/collapse.daisy.css',
    './styles/badge.daisy.css',
    './styles/accordion-utilities.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
})
class AccordionDaisyStylesComponent {}

/** A lazily created panel body, standing in for an expensive editor. */
@Component({
  selector: 'docs-accordion-lazy-editor',
  template: `
    <label class="docs-field">
      Card holder
      <input class="field" value="Ada Lovelace" />
    </label>
    <p class="docs-status">Created {{ created }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: `
    :host {
      display: grid;
      gap: var(--docs-space-2);
    }

    .field {
      font: inherit;
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--docs-border-strong);
      border-radius: var(--docs-radius-sm);
      background: transparent;
      color: inherit;
    }
  `,
})
class AccordionLazyEditorComponent {
  protected readonly created = new Date().toLocaleTimeString('en-GB');
}

@Component({
  selector: 'docs-accordion-page',
  imports: [
    AccordionDaisyStylesComponent,
    AccordionLazyEditorComponent,
    DocsExampleComponent,
    DocsPlaygroundComponent,
    DocsPlaygroundPreviewDirective,
    DocsReferencePageComponent,
    DocsSectionComponent,
    ZdAccordion,
    ZdAccordionContent,
    ZdAccordionItem,
    ZdBadge,
    ZdButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-accordion-daisy-styles />
    <docs-reference-page [reference]="reference">
      <docs-playground
        docsReferencePlayground
        label="Accordion"
        [controls]="controls"
        [snippet]="snippet"
      >
        <ng-template docsPlaygroundPreview let-values>
          <!-- Recreate the group when the mode changes, so states never conflict. -->
          @for (single of [values['oneAtATime'] === true]; track single) {
            <zd-accordion
              class="group"
              aria-label="Shipping questions"
              [indicator]="indicatorOf(values)"
              [variant]="variantOf(values)"
              [multiExpandable]="!single"
            >
              @for (faq of faqs; track faq.id) {
                <zd-accordion-item [heading]="faq.question"
                  ><p>{{ faq.answer }}</p></zd-accordion-item
                >
              }
            </zd-accordion>
          }
        </ng-template>
      </docs-playground>

      <docs-section
        id="controlled"
        level="3"
        heading="Controlled state"
        description="[(expanded)] keeps your signal in sync, and the group exports expandAll() and collapseAll()."
      >
        <docs-example label="settings" [files]="controlledFiles">
          <div class="docs-stack group">
            <zd-accordion
              #settings="zdAccordion"
              class="group"
              [headingLevel]="4"
              aria-label="Settings"
            >
              <zd-accordion-item heading="Profile" [(expanded)]="profileOpen">
                <p>Name, photo and pronouns.</p>
              </zd-accordion-item>
              <zd-accordion-item heading="Privacy">
                <p>Who can see your activity.</p>
              </zd-accordion-item>
            </zd-accordion>
            <div class="docs-cluster">
              <button zdButton type="button" size="sm" (click)="settings.expandAll()">
                Expand all
              </button>
              <button zdButton type="button" size="sm" (click)="settings.collapseAll()">
                Collapse all
              </button>
              <p class="docs-status" role="status">
                Profile {{ profileOpen() ? 'open' : 'closed' }}
              </p>
            </div>
          </div>
        </docs-example>
      </docs-section>

      <docs-section
        id="lazy"
        level="3"
        heading="Lazy content"
        description="A zdAccordionContent template is created when the section opens. preserveContent keeps it, and what you typed, after closing."
      >
        <docs-example label="billing.html" [code]="lazyCode">
          <zd-accordion class="group" [headingLevel]="4" aria-label="Billing">
            <zd-accordion-item heading="Billing details" preserveContent>
              <ng-template zdAccordionContent>
                <docs-accordion-lazy-editor />
              </ng-template>
            </zd-accordion-item>
          </zd-accordion>
        </docs-example>
      </docs-section>

      <docs-section
        id="header"
        level="3"
        heading="Heading content and actions"
        description="zdAccordionHeading replaces the heading text. zdAccordionActions sits beside the button, so its controls do not open or close the section."
      >
        <docs-example label="cards.html" [code]="headerCode">
          <zd-accordion class="group" [headingLevel]="4" aria-label="Saved cards">
            <zd-accordion-item>
              <span zdAccordionHeading
                >Card ending 4242 <span zdBadge size="sm">Default</span></span
              >
              <button zdAccordionActions zdButton type="button" size="sm">Edit</button>
              <p>Expires 04/28</p>
            </zd-accordion-item>
          </zd-accordion>
        </docs-example>
      </docs-section>

      <docs-section
        id="styling"
        level="3"
        heading="Styling an item"
        description="Classes on the item style its box. The classes input reaches the heading and the content."
      >
        <docs-example label="plan.html" [code]="stylingCode">
          <zd-accordion class="group" [headingLevel]="4" aria-label="Plan">
            <zd-accordion-item
              heading="Current plan"
              [expanded]="true"
              class="border-2 border-primary"
              [classes]="{ heading: 'bg-primary/10', content: 'pt-3 pb-6' }"
            >
              <p>Pro, billed yearly.</p>
            </zd-accordion-item>
          </zd-accordion>
        </docs-example>
      </docs-section>
    </docs-reference-page>
  `,
  styles: `
    .group {
      inline-size: 100%;
    }

    p {
      margin: 0;
    }
  `,
})
export class AccordionPageComponent {
  protected readonly reference = accordionReference;
  protected readonly controls = accordionPlaygroundControls;
  protected readonly snippet = accordionPlaygroundSnippet;
  protected readonly controlledFiles = controlledFiles;
  protected readonly lazyCode = lazyCode;
  protected readonly headerCode = accordionHeaderCode;
  protected readonly stylingCode = stylingCode;
  protected readonly profileOpen = signal(true);

  protected readonly faqs = [
    { id: 'returns', question: 'Returns', answer: 'Return any item within 30 days.' },
    { id: 'delivery', question: 'Delivery', answer: 'Orders ship in two working days.' },
    { id: 'warranty', question: 'Warranty', answer: 'Two years on every product.' },
  ] as const;

  protected indicatorOf(values: PlaygroundValues): ZdAccordionIndicator {
    return values['indicator'] as ZdAccordionIndicator;
  }

  protected variantOf(values: PlaygroundValues): ZdAccordionVariant {
    return values['variant'] as ZdAccordionVariant;
  }
}
