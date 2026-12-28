import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * Copies text to the clipboard. Rendered only after hydration because copying needs JavaScript;
 * the server HTML keeps the code itself selectable.
 */
@Component({
  selector: 'docs-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (enhanced()) {
      <button type="button" [attr.aria-label]="label()" (click)="copy()">
        {{ copied() ? 'Copied' : 'Copy' }}
      </button>
      <span class="docs-visually-hidden" role="status">{{
        copied() ? 'Copied to clipboard.' : ''
      }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    button {
      min-block-size: 2rem;
      padding-inline: 0.75rem;
      border: 0;
      border-radius: var(--docs-radius-sm);
      background: var(--docs-code-line);
      color: var(--docs-code-fg);
      font-family: var(--docs-font-sans);
      font-size: var(--docs-text-xs);
      font-weight: var(--docs-weight-semibold);
      cursor: pointer;
      transition: background var(--docs-duration) var(--docs-ease);
    }

    button:hover {
      background: var(--docs-code-active);
    }

    button:focus-visible {
      outline-color: var(--docs-code-fg);
    }
  `,
})
export class DocsCopyButtonComponent {
  private readonly document = inject(DOCUMENT);
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Text written to the clipboard. */
  readonly text = input.required<string>();
  /** Accessible name, e.g. "Copy import code". */
  readonly label = input('Copy code');

  protected readonly enhanced = signal(false);
  protected readonly copied = signal(false);

  constructor() {
    afterNextRender(() => this.enhanced.set(true));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    if (!clipboard) return;
    try {
      await clipboard.writeText(this.text());
    } catch {
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1600);
  }
}
