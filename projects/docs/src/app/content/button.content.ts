import { escapeTemplateText } from '../ui/reference/playground.component';
import type { DocsChipOption } from '../ui/reference/chip-group.component';
import type { PlaygroundControl, PlaygroundSnippet } from '../ui/reference/playground.component';
import type { DocsReference } from '../ui/reference/reference-page.component';
import {
  modifierClasses,
  plannedNotice,
  tailwindSource,
  themeColors,
} from './form-controls.content';

/**
 * Button reference content. Names, types and defaults mirror
 * projects/components/button/src/button.ts; button.content.spec.ts checks the inputs against it.
 */

export const buttonReference: DocsReference = {
  id: 'button',
  heading: 'Button',
  description:
    'Buttons trigger an action or submit a form. zdButton styles the native button, link or button-like input you already write, so forms, focus and keyboard keep working as the platform intends.',
  notice: plannedNotice,
  install: {
    description:
      'Import the directive, and register the modifier classes you use. They are added at runtime, so Tailwind can’t find them in your templates.',
    importCode: `import { ZdButton } from '@pranxy/zordon-ui/button';`,
    stylesCode: tailwindSource(
      modifierClasses('btn', {
        extra: [
          'btn-outline',
          'btn-dash',
          'btn-soft',
          'btn-ghost',
          'btn-link',
          'btn-active',
          'btn-disabled',
          'btn-wide',
          'btn-block',
          'btn-square',
          'btn-circle',
        ],
      }),
    ),
  },
  playgroundDescription:
    'Change the inputs and copy the template. Only non-default inputs are shown.',
  api: {
    description:
      'All inputs are signal inputs. Boolean inputs accept a bare attribute, like loading.',
    tables: [
      {
        id: 'inputs',
        heading: 'Inputs',
        caption: 'Button inputs',
        columns: [
          { key: 'name', label: 'Input', kind: 'name' },
          { key: 'default', label: 'Default', kind: 'code' },
          { key: 'classes', label: 'daisyUI class', kind: 'code' },
          { key: 'description', label: 'Description' },
        ],
        rows: [
          {
            name: 'color',
            note: '`ZdColor`',
            default: 'undefined',
            classes: 'btn-{color}',
            description: 'Semantic color from the active theme. Omit it for the base button.',
          },
          {
            name: 'variant',
            note: '`ZdButtonVariant`',
            default: 'undefined',
            classes: 'btn-{variant}',
            description: 'Visual weight. Omit it for a solid button.',
          },
          {
            name: 'size',
            note: '`ZdSize`',
            default: 'undefined',
            classes: 'btn-{size}',
            description:
              'Height, padding and font size. Without it, daisyUI’s medium size applies.',
          },
          {
            name: 'layout',
            note: '`ZdButtonLayout`',
            default: 'undefined',
            classes: 'btn-{layout}',
            description:
              '`wide` and `block` change the width. `square` and `circle` are for icon-only buttons.',
          },
          {
            name: 'active',
            note: '`boolean`',
            default: 'false',
            classes: 'btn-active',
            description: 'Pressed look only. It never adds toggle semantics.',
          },
          {
            name: 'pressed',
            note: '`boolean | null`',
            default: 'undefined',
            classes: 'btn-active',
            description: 'Controlled toggle state: sets `aria-pressed` and looks active when true.',
          },
          {
            name: 'loading',
            note: '`boolean`',
            default: 'false',
            classes: 'btn-disabled',
            description:
              'Pending state. Sets `aria-disabled`, keeps focus and blocks submit and navigation.',
          },
          {
            name: 'disabled',
            note: '`boolean`',
            default: 'false',
            classes: 'btn-disabled',
            description:
              'The native attribute on buttons and inputs. On links it sets `aria-disabled` and stops navigation.',
          },
        ],
      },
    ],
    contentAndEvents:
      'The element’s own content is the label; put icons and a spinner next to the text. There are no custom outputs: listen to the native (click). A disabled button never fires it. While loading, pointer clicks are ignored, but Enter and Space still reach your handler, so return early if the work is already running.',
    typesLabel: 'Types',
    typesCode: `import type { ZdButtonLayout, ZdButtonVariant, ZdColor } from '@pranxy/zordon-ui/button';
import type { ZdSize } from '@pranxy/zordon-ui';

type ZdColor =
  | 'neutral' | 'primary' | 'secondary' | 'accent'
  | 'info' | 'success' | 'warning' | 'error';
type ZdSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type ZdButtonVariant = 'outline' | 'dash' | 'soft' | 'ghost' | 'link';
type ZdButtonLayout = 'wide' | 'block' | 'square' | 'circle';`,
  },
  accessibility: {
    description: 'The native element brings the role, focus and keyboard behavior.',
    keyboard: {
      caption: 'Button keyboard support',
      columns: [
        { key: 'key', label: 'Key', kind: 'kbd' },
        { key: 'action', label: 'Action' },
      ],
      rows: [
        {
          key: 'Tab',
          action: 'Moves focus to the button. A natively disabled button is skipped.',
        },
        { key: 'Enter', action: 'Activates the button or follows the link.' },
        { key: 'Space', action: 'Activates the button. Links ignore Space, as in plain HTML.' },
      ],
    },
    features: [
      {
        title: 'Icon-only buttons need a name',
        body: 'Square and circle layouts have no visible text, so add an aria-label that says what the button does.',
      },
      {
        title: 'Loading keeps focus',
        body: 'loading sets aria-disabled and leaves the button focusable. It doesn’t add aria-busy: say what is pending in the label.',
      },
      {
        title: 'Disabled links stay focusable',
        body: 'Links have no native disabled state. disabled sets aria-disabled="true" and stops navigation, but the link stays in the tab order.',
      },
      {
        title: 'Don’t rely on color alone',
        body: 'Label by outcome: “Delete project”, not “Red button”.',
      },
    ],
  },
  customization: {
    description:
      'Button ships no CSS of its own. Your classes, styles and data-theme scopes are kept. daisyUI’s component variables work at any scope, but they can change between daisyUI releases.',
    table: {
      caption: 'Button CSS variables',
      columns: [
        { key: 'variable', label: 'Variable', kind: 'name' },
        { key: 'controls', label: 'Controls' },
      ],
      rows: [
        { variable: '--btn-color', controls: 'Fill color, set by `color`' },
        { variable: '--btn-fg', controls: 'Label color' },
        { variable: '--size', controls: 'Height, set by `size`' },
        { variable: '--btn-p', controls: 'Inline padding' },
        { variable: '--radius-field', controls: 'Corner radius, set by the theme' },
      ],
    },
    code: {
      label: 'src/styles.css',
      language: 'css',
      code: `/* Denser buttons inside toolbars only */
.toolbar [zdButton] {
  --size: 2rem;
  --btn-p: 0.625rem;
}`,
    },
  },
  ssr: 'The server renders the same native markup, with no generated IDs or browser-only state. Hydration only attaches the activation guard.',
  related: ['join', 'dropdown', 'swap', 'fab'],
};

const choices = (values: readonly string[]): readonly DocsChipOption[] =>
  values.map(value => ({ value, label: value }));

export const buttonControls: readonly PlaygroundControl[] = [
  {
    kind: 'choice',
    key: 'color',
    options: [
      { value: 'default', label: 'default', swatch: 'var(--color-base-200)' },
      ...themeColors.map(color => ({
        value: color,
        label: color,
        swatch: `var(--color-${color})`,
      })),
    ],
    defaultValue: 'primary',
    omit: ['default'],
  },
  {
    kind: 'choice',
    key: 'variant',
    options: choices(['solid', 'outline', 'dash', 'soft', 'ghost', 'link']),
    defaultValue: 'solid',
    omit: ['solid'],
  },
  {
    kind: 'choice',
    key: 'size',
    options: choices(['xs', 'sm', 'md', 'lg', 'xl']),
    defaultValue: 'md',
    omit: ['md'],
  },
  {
    kind: 'choice',
    key: 'layout',
    options: choices(['default', 'wide', 'block', 'square', 'circle']),
    defaultValue: 'default',
    omit: ['default'],
  },
  { kind: 'boolean', key: 'loading', defaultValue: false },
  { kind: 'boolean', key: 'disabled', defaultValue: false },
  { kind: 'text', key: 'label', defaultValue: 'Button' },
];

export const isIconOnly = (layout: unknown): boolean => layout === 'square' || layout === 'circle';

export const buttonSnippet: PlaygroundSnippet = {
  render: (attributes, values) => {
    const iconOnly = isIconOnly(values['layout']);
    const content = [
      ...(values['loading']
        ? ['<span class="loading loading-spinner loading-xs" aria-hidden="true"></span>']
        : []),
      iconOnly
        ? '<svg aria-hidden="true">…</svg>'
        : escapeTemplateText(String(values['label'] ?? '')),
    ];
    const name = iconOnly ? ' aria-label="Add"' : '';
    const body = content.length > 1 ? `\n  ${content.join('\n  ')}\n` : content[0];
    return `<button zdButton${attributes}${name}>${body}</button>`;
  },
};

export const buttonExamples = {
  colors: `<button zdButton>Default</button>
<button zdButton color="primary">Primary</button>
<button zdButton color="error">Error</button>`,
  variants: `<button zdButton variant="outline">Outline</button>
<button zdButton variant="soft">Soft</button>
<button zdButton variant="link">Link</button>`,
  sizes: `<button zdButton color="primary" size="xs">Extra small</button>
<button zdButton color="primary" size="xl">Extra large</button>`,
  icons: `<button zdButton color="primary"><svg aria-hidden="true">…</svg> Download</button>
<button zdButton layout="circle" aria-label="Like"><svg aria-hidden="true">…</svg></button>`,
  states: `<button zdButton color="primary" [loading]="saving()" (click)="save()">
  @if (saving()) {
    <span class="loading loading-spinner loading-xs" aria-hidden="true"></span>
    Saving…
  } @else {
    Save
  }
</button>
<button zdButton disabled>Disabled</button>`,
  links: `<a zdButton color="neutral" layout="wide" routerLink="/docs/installation">Read the guide</a>
<button zdButton color="secondary" layout="block">Block button</button>`,
} as const;
