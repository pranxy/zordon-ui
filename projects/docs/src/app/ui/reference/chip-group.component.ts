import { ChangeDetectionStrategy, Component, inject, input, model } from '@angular/core';
import { ZdIdGenerator } from '@pranxy/zordon-ui';

export interface DocsChipOption {
  readonly value: string;
  readonly label: string;
  readonly count?: number;
  /** CSS colour for a leading dot, e.g. "var(--color-primary)". */
  readonly swatch?: string;
}

/**
 * Single-choice pill group built on native radio inputs, so arrow keys, form semantics and
 * screen-reader announcements come from the platform.
 * `field` is the compact playground control; `pill` is the filter row on the component index.
 */
@Component({
  selector: 'docs-chip-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'appearance()' },
  template: `
    <fieldset>
      <legend [class.docs-visually-hidden]="hideLegend()">
        {{ label() }}
      </legend>
      <div class="chips">
        @for (option of options(); track option.value) {
          <label [class.selected]="option.value === value()">
            <input
              type="radio"
              [name]="name"
              [value]="option.value"
              [checked]="option.value === value()"
              (change)="value.set(option.value)"
            />
            @if (option.swatch) {
              <span class="swatch" [style.background]="option.swatch" aria-hidden="true"></span>
            }
            {{ option.label }}
            @if (option.count !== undefined) {
              <span class="count">{{ option.count }}</span>
            }
          </label>
        }
      </div>
    </fieldset>
  `,
  styles: `
    fieldset {
      margin: 0;
      padding: 0;
      border: 0;
      min-inline-size: 0;
    }

    legend {
      padding: 0;
      margin-block-end: 0.5rem;
      font-family: var(--docs-font-mono);
      font-size: var(--docs-text-xs);
      font-weight: var(--docs-weight-semibold);
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }

    label {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      min-block-size: 2.125rem;
      padding-inline: 0.625rem;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-sm);
      background: var(--docs-surface);
      color: var(--docs-text);
      font-size: 0.75rem;
      font-weight: var(--docs-weight-medium);
      cursor: pointer;
      transition:
        background var(--docs-duration) var(--docs-ease),
        color var(--docs-duration) var(--docs-ease);
    }

    label:hover {
      border-color: var(--docs-border-strong);
    }

    input {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    label:has(input:focus-visible) {
      outline: 2px solid var(--docs-accent-strong);
      outline-offset: 2px;
    }

    .swatch {
      inline-size: 0.75rem;
      block-size: 0.75rem;
      border-radius: 50%;
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--docs-text) 20%, transparent);
    }

    .count {
      color: var(--docs-muted-text);
      font-weight: var(--docs-weight-regular);
    }

    .selected,
    .selected:hover {
      border-color: var(--docs-accent-strong);
      background: var(--docs-subtle);
    }

    :host(.pill) .chips {
      gap: 0.5rem;
    }

    :host(.pill) label {
      min-block-size: 2.25rem;
      padding-inline: 0.875rem;
      border-radius: var(--docs-radius-pill);
      font-size: var(--docs-text-sm);
    }

    :host(.pill) .selected {
      border-color: var(--docs-accent-fill);
      background: var(--docs-accent-fill);
      color: var(--docs-accent-text);
    }

    :host(.pill) .selected .count {
      color: inherit;
    }
  `,
})
export class DocsChipGroupComponent {
  readonly label = input.required<string>();
  readonly options = input.required<readonly DocsChipOption[]>();
  readonly value = model.required<string>();
  readonly appearance = input<'field' | 'pill'>('field');
  readonly hideLegend = input(false);

  protected readonly name = inject(ZdIdGenerator).next('docs-chip-group');
}
