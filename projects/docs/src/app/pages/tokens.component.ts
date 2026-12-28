import { ChangeDetectionStrategy, Component } from '@angular/core';
import type { ZdSize } from '@pranxy/zordon-ui';
import { ZdButton } from '@pranxy/zordon-ui/button';

import {
  DocsApiTableComponent,
  DocsCodeBlockComponent,
  DocsPageHeaderComponent,
  DocsSectionComponent,
  type DocsTableColumn,
  type DocsTableRow,
} from '../ui';

const colors = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'base-100',
  'base-200',
  'base-300',
  'info',
  'success',
  'warning',
  'error',
] as const;

const radii = [
  {
    token: '--radius-selector',
    value: '0.5rem',
    usedBy: 'Checkbox, toggle, badge',
    preview: 'selector',
  },
  {
    token: '--radius-field',
    value: '0.25rem',
    usedBy: 'Button, input, select, tab',
    preview: 'field',
  },
  { token: '--radius-box', value: '0.5rem', usedBy: 'Card, modal, alert', preview: 'box' },
] as const;

const sizeColumns: readonly DocsTableColumn[] = [
  { key: 'size', label: 'size', kind: 'name' },
  { key: 'height', label: 'Height', kind: 'code' },
  { key: 'font', label: 'Font size', kind: 'code' },
  { key: 'classes', label: 'daisyUI class', kind: 'code' },
];

const sizeRows: readonly DocsTableRow[] = [
  { size: 'xs', height: '1.5rem · 24px', font: '0.6875rem · 11px', classes: 'btn-xs, input-xs' },
  { size: 'sm', height: '2rem · 32px', font: '0.75rem · 12px', classes: 'btn-sm, input-sm' },
  {
    size: 'md (default)',
    height: '2.5rem · 40px',
    font: '0.875rem · 14px',
    classes: 'btn-md, input-md',
  },
  { size: 'lg', height: '3rem · 48px', font: '1.125rem · 18px', classes: 'btn-lg, input-lg' },
  { size: 'xl', height: '3.5rem · 56px', font: '1.375rem · 22px', classes: 'btn-xl, input-xl' },
];

const effectColumns: readonly DocsTableColumn[] = [
  { key: 'token', label: 'Token', kind: 'name' },
  { key: 'value', label: 'Default', kind: 'code' },
  { key: 'effect', label: 'Effect' },
];

const effectRows: readonly DocsTableRow[] = [
  { token: '--border', value: '1px', effect: 'Border width of fields, buttons and boxes.' },
  {
    token: '--depth',
    value: '1',
    effect: '1 adds a subtle shadow and highlight to components; 0 makes them flat.',
  },
  { token: '--noise', value: '0', effect: '1 adds a fine grain texture to component backgrounds.' },
];

const typeScale = [
  { name: 'text-4xl', size: '36px / 40px' },
  { name: 'text-3xl', size: '30px / 36px' },
  { name: 'text-2xl', size: '24px / 32px' },
  { name: 'text-xl', size: '20px / 28px' },
  { name: 'text-base', size: '16px / 24px' },
  { name: 'text-sm', size: '14px / 20px' },
  { name: 'text-xs', size: '12px / 16px' },
] as const;

@Component({
  selector: 'docs-tokens-page',
  imports: [
    DocsApiTableComponent,
    DocsCodeBlockComponent,
    DocsPageHeaderComponent,
    DocsSectionComponent,
    ZdButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="docs-prose" aria-labelledby="page-title">
      <docs-page-header
        heading="Design tokens"
        description="Zordon UI components are styled by daisyUI’s CSS variables. Change a token in your theme and every component that reads it follows."
      />

      <docs-section id="colors" heading="Colors">
        <p docsSectionIntro class="docs-lead">
          Colors are named by role, not hue. The seven semantic colors and neutral have a
          <code>-content</code> partner for text and icons on top of them; the three base colors
          share <code>--color-base-content</code>. Swatches show the current mode; switch it in the
          header.
        </p>
        <ul class="colors">
          @for (color of colors; track color) {
            <li>
              <span [class]="'sample ' + color" aria-hidden="true">Aa</span>
              <span class="caption">
                <strong>{{ color }}</strong>
                <code>--color-{{ color }}</code>
              </span>
            </li>
          }
        </ul>
      </docs-section>

      <docs-section
        id="radius"
        heading="Radius"
        description="Three radius tokens cover every component. Values are the light and dark themes’ defaults."
      >
        <div class="table" tabindex="0" role="region" aria-label="Radius tokens">
          <table>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Default</th>
                <th scope="col">Used by</th>
                <th scope="col">Preview</th>
              </tr>
            </thead>
            <tbody>
              @for (radius of radii; track radius.token) {
                <tr>
                  <th scope="row">
                    <code>{{ radius.token }}</code>
                  </th>
                  <td>
                    <code>{{ radius.value }}</code>
                  </td>
                  <td>{{ radius.usedBy }}</td>
                  <td><span [class]="'corner ' + radius.preview" aria-hidden="true"></span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </docs-section>

      <docs-section id="sizes" heading="Sizes">
        <p docsSectionIntro class="docs-lead">
          Components with a size input share one scale, built from <code>--size-field</code> and
          <code>--size-selector</code>, both 0.25rem by default.
        </p>
        <div class="sizes">
          @for (size of sizes; track size) {
            <button zdButton type="button" color="primary" [size]="size">{{ size }}</button>
          }
        </div>
        <docs-api-table caption="Component sizes" [columns]="sizeColumns" [rows]="sizeRows" />
      </docs-section>

      <docs-section id="effects" heading="Border, depth and noise">
        <docs-api-table
          caption="Border, depth and noise tokens"
          [columns]="effectColumns"
          [rows]="effectRows"
        />
      </docs-section>

      <docs-section
        id="type"
        heading="Typography"
        description="daisyUI sets no font family, so components use your app’s font. For text outside components, use Tailwind’s type scale."
      >
        <div class="table" tabindex="0" role="region" aria-label="Type scale">
          <table>
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">Size / line height</th>
                <th scope="col">Sample</th>
              </tr>
            </thead>
            <tbody>
              @for (step of typeScale; track step.name) {
                <tr>
                  <th scope="row">
                    <code>{{ step.name }}</code>
                  </th>
                  <td>
                    <code>{{ step.size }}</code>
                  </td>
                  <td [class]="'type ' + step.name">Ship it today</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </docs-section>

      <docs-section
        id="usage"
        heading="Use tokens in your own code"
        description="daisyUI exposes each token as a Tailwind utility and as a CSS variable, so your own markup follows the active theme too."
      >
        <div class="pair">
          <docs-code-block label="Utilities" language="html" [code]="utilitiesCode" />
          <docs-code-block label="CSS variables" language="css" [code]="variablesCode" />
        </div>
      </docs-section>
    </article>
  `,
  styleUrl: './tokens.component.css',
})
export class TokensPageComponent {
  protected readonly colors = colors;
  protected readonly radii = radii;
  protected readonly sizes: readonly ZdSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
  protected readonly sizeColumns = sizeColumns;
  protected readonly sizeRows = sizeRows;
  protected readonly effectColumns = effectColumns;
  protected readonly effectRows = effectRows;
  protected readonly typeScale = typeScale;
  protected readonly utilitiesCode = `<div class="bg-base-200 rounded-box p-4">
  <p class="text-primary">Themed</p>
</div>`;
  protected readonly variablesCode = `.panel {
  background: var(--color-base-200);
  border-radius: var(--radius-box);
}`;
}
