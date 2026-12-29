import type {
  PlaygroundControl,
  PlaygroundTemplateSnippet,
} from '../ui/reference/playground.component';
import type { DocsReference } from '../ui/reference/reference-page.component';
import { plannedNotice, tailwindSource } from './form-controls.content';

/**
 * Accordion reference content. Mirrors projects/components/accordion/src/accordion.ts and
 * docs/components/accordion.md — update them together.
 */

const choices = (values: readonly string[]) => values.map(value => ({ value, label: value }));

export const accordionReference: DocsReference = {
  id: 'accordion',
  heading: 'Accordion',
  description:
    'Grouped expandable sections built on Angular Aria: native headings and buttons, arrow-key movement between sections, and optional lazy content.',
  notice: plannedNotice,
  install: {
    description:
      'Import the group and the item, and the content directive for lazy content. Items use daisyUI’s collapse classes; register them with Tailwind.',
    importCode: `import {
  ZdAccordion,
  ZdAccordionContent,
  ZdAccordionItem,
} from '@pranxy/zordon-ui/accordion';`,
    stylesCode: tailwindSource(
      'collapse collapse-open collapse-close collapse-title collapse-content collapse-arrow collapse-plus',
    ),
  },
  playgroundDescription:
    'Tab to a section, then use the arrow keys, Home and End. With one-at-a-time, opening an item closes the others.',
  api: {
    description:
      'The group sets what its sections share. Each item renders its heading, button and panel, and connects them.',
    tables: [
      {
        id: 'parts',
        heading: 'Parts',
        caption: 'Accordion parts and inputs',
        columns: [
          { key: 'name', label: 'Part', kind: 'name' },
          { key: 'description', label: 'Inputs and members' },
        ],
        rows: [
          {
            name: 'zd-accordion',
            description:
              '`multiExpandable` (true), `indicator` (`arrow`, `plus` or `none`), `variant` (`joined` or `separated`), `headingLevel` (2 to 6, default 3), `disabled`, `softDisabled` (true), `wrap`; `expandAll()`, `collapseAll()`.',
          },
          {
            name: 'zd-accordion-item',
            description:
              '`heading`, `[(expanded)]`, `disabled`, `preserveContent`, `classes` (`heading`, `content`); `expand()`, `collapse()`, `toggle()`, `focus()`.',
          },
          {
            name: '[zdAccordionHeading]',
            description:
              'Heading content instead of `heading`. It sits inside the button, so it cannot hold controls.',
          },
          {
            name: '[zdAccordionActions]',
            description: 'Buttons or links beside the heading.',
          },
          {
            name: 'ng-template[zdAccordionContent]',
            description:
              'Lazy content, created when the section opens. A direct child of the item.',
          },
        ],
      },
    ],
  },
  accessibility: {
    description:
      'Angular Aria connects each button to its panel with aria-expanded and aria-controls and handles the group keys.',
    features: [
      {
        title: 'Real headings',
        body: 'Each button sits in a native h2 to h6, so the sections show up in heading navigation. Set headingLevel to fit the page.',
      },
      {
        title: 'Stable ids',
        body: 'Buttons and panels get matching ids on server and client. For deep links, put an id on the item.',
      },
      {
        title: 'Closed means inert',
        body: 'Closing panels become inert immediately and hide after their visual exit. Reduced motion hides them immediately; preserved lazy content remains mounted.',
      },
      {
        title: 'Soft disabled',
        body: 'Disabled items stay focusable and discoverable by default; turn softDisabled off to skip them.',
      },
    ],
    keyboard: {
      caption: 'Accordion keyboard',
      columns: [
        { key: 'key', label: 'Key', kind: 'kbd' },
        { key: 'action', label: 'Action' },
      ],
      rows: [
        { key: 'Enter / Space', action: 'Expands or collapses the focused section' },
        { key: '↓ / ↑', action: 'Next or previous section (wraps when wrap is on)' },
        { key: 'Home / End', action: 'First or last section' },
      ],
    },
  },
  customization: {
    description:
      'Tailwind utilities on the item and in classes override the default border, heading weight and content spacing. For a no-JavaScript accordion, use Collapse on native details elements instead.',
    code: {
      label: 'faq.html',
      language: 'html',
      code: `<!-- Native alternative: works before hydration -->
<details zdCollapse name="faq">…</details>
<details zdCollapse name="faq">…</details>`,
    },
  },
  ssr: 'Eagerly projected content is in the server HTML; sections become interactive after hydration. Keep initial expanded states the same on server and client.',
};

export const accordionPlaygroundControls: readonly PlaygroundControl[] = [
  {
    kind: 'choice',
    key: 'indicator',
    options: choices(['arrow', 'plus', 'none']),
    defaultValue: 'arrow',
    omit: ['arrow'],
  },
  {
    kind: 'choice',
    key: 'variant',
    options: choices(['joined', 'separated']),
    defaultValue: 'joined',
    omit: ['joined'],
  },
  { kind: 'boolean', key: 'oneAtATime', defaultValue: true },
];

export const accordionPlaygroundSnippet: PlaygroundTemplateSnippet = {
  render: attributes => {
    const group = attributes.replace(' oneAtATime', ' [multiExpandable]="false"');
    return `<zd-accordion${group} aria-label="Shipping questions">
  <zd-accordion-item heading="Returns">
    <p>Return any item within 30 days.</p>
  </zd-accordion-item>
  <!-- …more items -->
</zd-accordion>`;
  },
};

export const lazyCode = `<zd-accordion-item heading="Billing details" preserveContent>
  <ng-template zdAccordionContent>
    <app-billing-editor />
  </ng-template>
</zd-accordion-item>`;

export const accordionHeaderCode = `<zd-accordion-item>
  <span zdAccordionHeading>Card ending 4242 <span zdBadge size="sm">Default</span></span>
  <button zdAccordionActions zdButton type="button" size="sm">Edit</button>
  <p>Expires 04/28</p>
</zd-accordion-item>`;

export const stylingCode = `<zd-accordion-item
  heading="Current plan"
  class="border-2 border-primary"
  [classes]="{ heading: 'bg-primary/10', content: 'pt-3 pb-6' }"
>
  <p>Pro, billed yearly.</p>
</zd-accordion-item>`;

export const controlledFiles = [
  {
    label: 'settings.html',
    language: 'html' as const,
    code: `<zd-accordion #group="zdAccordion" aria-label="Settings">
  <zd-accordion-item heading="Profile" [(expanded)]="profileOpen">…</zd-accordion-item>
  <zd-accordion-item heading="Privacy">…</zd-accordion-item>
</zd-accordion>
<button type="button" (click)="group.expandAll()">Expand all</button>
<button type="button" (click)="group.collapseAll()">Collapse all</button>`,
  },
  {
    label: 'settings.ts',
    language: 'ts' as const,
    code: `protected readonly profileOpen = signal(true);`,
  },
];
