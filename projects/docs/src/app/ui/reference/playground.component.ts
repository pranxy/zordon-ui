import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
} from '@angular/core';

import { DocsCodeBlockComponent } from '../code/code-block.component';
import { DocsChipGroupComponent, type DocsChipOption } from './chip-group.component';

export type PlaygroundValue = string | boolean;
export type PlaygroundValues = Readonly<Record<string, PlaygroundValue>>;

export interface PlaygroundChoiceControl {
  readonly kind: 'choice';
  /** Input name; also the attribute written into the snippet. */
  readonly key: string;
  readonly options: readonly DocsChipOption[];
  readonly defaultValue: string;
  /** Values that are written without an attribute (e.g. the default look). */
  readonly omit?: readonly string[];
}

export interface PlaygroundBooleanControl {
  readonly kind: 'boolean';
  readonly key: string;
  readonly defaultValue: boolean;
}

/** Free text for the snippet's content. Never written as an attribute. */
export interface PlaygroundTextControl {
  readonly kind: 'text';
  readonly key: string;
  readonly defaultValue: string;
}

export type PlaygroundControl =
  PlaygroundChoiceControl | PlaygroundBooleanControl | PlaygroundTextControl;

/** A single element: `<element directive …attributes>content</element>`. */
export interface PlaygroundElementSnippet {
  /** Host element, e.g. "button". */
  readonly element: string;
  /** Directive attribute, e.g. "zdButton". */
  readonly directive: string;
  readonly content: string;
}

/** Any other markup; receives the serialised attributes (each with a leading space). */
export interface PlaygroundTemplateSnippet {
  readonly render: (attributes: string, values: PlaygroundValues) => string;
}

export type PlaygroundSnippet = PlaygroundElementSnippet | PlaygroundTemplateSnippet;

/** Builds the snippet shown under the playground. */
export function playgroundCode(
  snippet: PlaygroundSnippet,
  controls: readonly PlaygroundControl[],
  values: PlaygroundValues,
): string {
  const attributes = playgroundAttributes(controls, values);
  if ('render' in snippet) return snippet.render(attributes, values);
  const { element, directive, content } = snippet;
  return `<${element} ${directive}${attributes}>${content}</${element}>`;
}

/** Escapes viewer text so the snippet stays a valid Angular template. */
export function escapeTemplateText(text: string): string {
  return text.replace(/[&<>{}@]/g, character => `&#${character.charCodeAt(0)};`);
}

/** Marks the template that renders the live preview; its context is the current values. */
@Directive({ selector: 'ng-template[docsPlaygroundPreview]' })
export class DocsPlaygroundPreviewDirective {
  readonly template = inject<TemplateRef<{ $implicit: PlaygroundValues }>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: DocsPlaygroundPreviewDirective,
    context: unknown,
  ): context is { $implicit: PlaygroundValues } {
    void context; // Only the type predicate matters.
    return true;
  }
}

/** Serialises non-default control values as template attributes. */
export function playgroundAttributes(
  controls: readonly PlaygroundControl[],
  values: PlaygroundValues,
): string {
  return controls
    .map(control => {
      const value = values[control.key];
      if (control.kind === 'text') return '';
      if (control.kind === 'boolean') return value === true ? ` ${control.key}` : '';
      if (typeof value !== 'string' || control.omit?.includes(value)) return '';
      return ` ${control.key}="${value}"`;
    })
    .join('');
}

/**
 * Live, schema-driven playground: the real component in the preview, the exact snippet underneath,
 * and the controls on the side. Controls are native inputs, so the server HTML is complete.
 */
@Component({
  selector: 'docs-playground',
  imports: [DocsChipGroupComponent, DocsCodeBlockComponent, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="result">
      <div class="preview" aria-live="off">
        @if (preview(); as marker) {
          <ng-container
            [ngTemplateOutlet]="marker.template"
            [ngTemplateOutletContext]="{ $implicit: values() }"
          />
        }
      </div>
      <docs-code-block
        [code]="code()"
        language="html"
        label="playground.html"
        copyLabel="Copy playground code"
        [wrap]="true"
      />
    </div>
    <form
      class="controls"
      [attr.aria-label]="label() + ' controls'"
      (submit)="$event.preventDefault()"
    >
      @for (control of choiceControls(); track control.key) {
        <docs-chip-group
          [label]="control.key"
          [options]="control.options"
          [value]="$any(values()[control.key])"
          (valueChange)="set(control.key, $event)"
        />
      }
      @if (booleanControls().length) {
        <div class="toggles">
          @for (control of booleanControls(); track control.key) {
            <label>
              <input
                type="checkbox"
                [checked]="values()[control.key] === true"
                (change)="set(control.key, $any($event.target).checked)"
              />
              {{ control.key }}
            </label>
          }
        </div>
      }
      @for (control of textControls(); track control.key) {
        <label class="text">
          {{ control.key }}
          <input
            type="text"
            [value]="values()[control.key]"
            (input)="set(control.key, $any($event.target).value)"
          />
        </label>
      }
    </form>
  `,
  styles: `
    :host {
      --docs-code-frame-border: 0;
      --docs-code-frame-radius: 0;
      display: flex;
      flex-wrap: wrap;
      overflow: hidden;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-xl);
    }

    .result {
      flex: 999 1 22rem;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: 1fr auto;
      min-inline-size: 0;
    }

    .preview {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      place-items: center;
      min-block-size: 18.75rem;
      padding: 2rem;
      background:
        radial-gradient(circle, var(--docs-border) 1px, transparent 1px) 0 0 / 1rem 1rem,
        var(--docs-surface);
    }

    .controls {
      flex: 1 1 20rem;
      display: grid;
      align-content: start;
      gap: 1.125rem;
      min-inline-size: 0;
      padding: 1.25rem;
      /* Overlaps the frame's own edge when the panel wraps under the preview. */
      margin-inline-start: -1px;
      border-inline-start: 1px solid var(--docs-border);
      background: var(--docs-surface-raised);
    }

    .toggles {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
    }

    .toggles label {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-block-size: 1.75rem;
      font-family: var(--docs-font-mono);
      font-size: var(--docs-text-xs);
      cursor: pointer;
    }

    .toggles input {
      inline-size: 1.125rem;
      block-size: 1.125rem;
      margin: 0;
      accent-color: var(--docs-accent);
    }

    .text {
      display: grid;
      gap: 0.375rem;
      font-family: var(--docs-font-mono);
      font-size: var(--docs-text-xs);
      font-weight: var(--docs-weight-semibold);
    }

    .text input {
      inline-size: 100%;
      min-block-size: 2.375rem;
      padding-inline: 0.75rem;
      border: 1px solid var(--docs-border-strong);
      border-radius: var(--docs-radius-sm);
      background: var(--docs-surface);
      color: var(--docs-text);
      font-family: var(--docs-font-sans);
      font-size: var(--docs-text-sm);
      font-weight: var(--docs-weight-regular);
    }

    @media (max-width: 47.5rem) {
      .preview {
        min-block-size: 11rem;
        padding: 1.5rem 1rem;
      }
    }
  `,
})
export class DocsPlaygroundComponent {
  readonly label = input.required<string>();
  readonly controls = input.required<readonly PlaygroundControl[]>();
  readonly snippet = input.required<PlaygroundSnippet>();

  protected readonly preview = contentChild(DocsPlaygroundPreviewDirective);
  protected readonly defaults = computed<PlaygroundValues>(() =>
    Object.fromEntries(this.controls().map(control => [control.key, control.defaultValue])),
  );
  protected readonly values = linkedSignal<PlaygroundValues>(() => this.defaults());
  protected readonly choiceControls = computed(() =>
    this.controls().filter(
      (control): control is PlaygroundChoiceControl => control.kind === 'choice',
    ),
  );
  protected readonly booleanControls = computed(() =>
    this.controls().filter(
      (control): control is PlaygroundBooleanControl => control.kind === 'boolean',
    ),
  );
  protected readonly textControls = computed(() =>
    this.controls().filter((control): control is PlaygroundTextControl => control.kind === 'text'),
  );
  protected readonly code = computed(() =>
    playgroundCode(this.snippet(), this.controls(), this.values()),
  );

  protected set(key: string, value: PlaygroundValue): void {
    this.values.update(current => ({ ...current, [key]: value }));
  }

  /** Restores every control's default. Called by the page's "Reset" action. */
  reset(): void {
    this.values.set(this.defaults());
  }
}
