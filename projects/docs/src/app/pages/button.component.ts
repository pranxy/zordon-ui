import { TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ZdSize } from '@pranxy/zordon-ui';
import {
  ZdButton,
  type ZdButtonLayout,
  type ZdButtonVariant,
  type ZdColor,
} from '@pranxy/zordon-ui/button';

import {
  buttonControls,
  buttonExamples,
  buttonReference,
  buttonSnippet,
  isIconOnly,
} from '../content/button.content';
import { themeColors } from '../content/form-controls.content';
import {
  DocsExampleComponent,
  DocsPlaygroundComponent,
  DocsPlaygroundPreviewDirective,
  DocsReferencePageComponent,
  DocsSectionComponent,
  type PlaygroundValues,
} from '../ui';

const sizes: readonly { readonly size: ZdSize; readonly label: string }[] = [
  { size: 'xs', label: 'Extra small' },
  { size: 'sm', label: 'Small' },
  { size: 'md', label: 'Medium' },
  { size: 'lg', label: 'Large' },
  { size: 'xl', label: 'Extra large' },
];

@Component({
  selector: 'docs-button-page',
  imports: [
    DocsExampleComponent,
    DocsPlaygroundComponent,
    DocsPlaygroundPreviewDirective,
    DocsReferencePageComponent,
    DocsSectionComponent,
    RouterLink,
    TitleCasePipe,
    ZdButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-reference-page [reference]="reference">
      <docs-playground
        docsReferencePlayground
        label="Button"
        [controls]="controls"
        [snippet]="snippet"
      >
        <ng-template docsPlaygroundPreview let-values>
          <button
            zdButton
            type="button"
            [color]="color(values)"
            [variant]="variant(values)"
            [size]="size(values)"
            [layout]="layout(values)"
            [loading]="values['loading'] === true"
            [disabled]="values['disabled'] === true"
            [attr.aria-label]="iconOnly(values) ? 'Add' : null"
          >
            @if (values['loading'] === true) {
              <span class="loading loading-spinner loading-xs" aria-hidden="true"></span>
            }
            @if (!iconOnly(values)) {
              {{ values['label'] }}
            } @else {
              <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            }
          </button>
        </ng-template>
      </docs-playground>

      <docs-section
        id="colors"
        level="3"
        heading="Colors"
        description="Use color for meaning: primary for the main action, error for destructive ones."
      >
        <docs-example label="colors.html" [code]="examples.colors">
          <button zdButton type="button">Default</button>
          @for (color of colors; track color) {
            <button zdButton type="button" [color]="color">{{ color | titlecase }}</button>
          }
        </docs-example>
      </docs-section>

      <docs-section
        id="variants"
        level="3"
        heading="Variants"
        description="Lower the emphasis for secondary actions. Variants combine with any color."
      >
        <docs-example label="variants.html" [code]="examples.variants">
          <button zdButton type="button" color="primary">Solid</button>
          @for (variant of variants; track variant) {
            <button zdButton type="button" [variant]="variant">
              {{ variant | titlecase }}
            </button>
          }
        </docs-example>
      </docs-section>

      <docs-section
        id="sizes"
        level="3"
        heading="Sizes"
        description="Five sizes share the scale used by inputs and selects, so a row of controls lines up."
      >
        <docs-example label="sizes.html" [code]="examples.sizes">
          @for (item of sizes; track item.size) {
            <button zdButton type="button" color="primary" [size]="item.size">
              {{ item.label }}
            </button>
          }
        </docs-example>
      </docs-section>

      <docs-section
        id="icons"
        level="3"
        heading="Shapes and icons"
        description="Put an icon before or after the label. Icon-only buttons use the square or circle layout and need an aria-label."
      >
        <docs-example label="icons.html" [code]="examples.icons">
          <button zdButton type="button" color="primary">
            <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
            </svg>
            Download
          </button>
          <button zdButton type="button" variant="outline">
            Continue
            <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <button zdButton type="button" color="secondary" layout="square" aria-label="Add item">
            <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button zdButton type="button" layout="circle" aria-label="Like">
            <svg class="docs-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 20s-7-4.6-9-9c-1.3-3 .7-6 3.7-6 2.2 0 4 1.3 5.3 3.2C13.3 6.3 15.1 5 17.3 5c3 0 5 3 3.7 6-2 4.4-9 9-9 9Z"
              />
            </svg>
          </button>
        </docs-example>
      </docs-section>

      <docs-section
        id="states"
        level="3"
        heading="Loading and disabled"
        description="loading blocks the button without dropping focus. Show a spinner in the label while it is true."
      >
        <docs-example label="states.html" [code]="examples.states">
          <button zdButton type="button" color="primary" [loading]="saving()" (click)="save()">
            @if (saving()) {
              <span class="loading loading-spinner loading-xs" aria-hidden="true"></span>
              Saving…
            } @else {
              Save
            }
          </button>
          <button zdButton type="button" disabled>Disabled</button>
          <span class="docs-visually-hidden" role="status">{{ saveMessage() }}</span>
        </docs-example>
      </docs-section>

      <docs-section
        id="links"
        level="3"
        heading="Links and width"
        description="Use a link to navigate. The wide layout is up to 16rem wide; block fills the container."
      >
        <docs-example label="links.html" [code]="examples.links">
          <a zdButton color="neutral" layout="wide" routerLink="/docs/installation"
            >Read the guide</a
          >
          <button zdButton type="button" color="secondary" layout="block">Block button</button>
        </docs-example>
      </docs-section>
    </docs-reference-page>
  `,
})
export class ButtonPageComponent {
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly reference = buttonReference;
  protected readonly controls = buttonControls;
  protected readonly snippet = buttonSnippet;
  protected readonly examples = buttonExamples;
  protected readonly colors = themeColors;
  protected readonly variants: readonly ZdButtonVariant[] = [
    'outline',
    'dash',
    'soft',
    'ghost',
    'link',
  ];
  protected readonly sizes = sizes;

  protected readonly saving = signal(false);
  protected readonly saveMessage = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected color(values: PlaygroundValues): ZdColor | undefined {
    const value = values['color'];
    return value === 'default' ? undefined : (value as ZdColor);
  }

  protected variant(values: PlaygroundValues): ZdButtonVariant | undefined {
    const value = values['variant'];
    return value === 'solid' ? undefined : (value as ZdButtonVariant);
  }

  protected size(values: PlaygroundValues): ZdSize {
    return values['size'] as ZdSize;
  }

  protected layout(values: PlaygroundValues): ZdButtonLayout | undefined {
    const value = values['layout'];
    return value === 'default' ? undefined : (value as ZdButtonLayout);
  }

  protected iconOnly(values: PlaygroundValues): boolean {
    return isIconOnly(values['layout']);
  }

  protected save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.saveMessage.set('Saving…');
    this.timer = setTimeout(() => {
      this.saving.set(false);
      this.saveMessage.set('Saved');
    }, 1500);
  }
}
