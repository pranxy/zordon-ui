import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  output,
  signal,
} from '@angular/core';
import { ZdKbd } from '@pranxy/zordon-ui/kbd';

/** Header control that opens search. Collapses to its icon on narrow screens. */
@Component({
  selector: 'docs-search-button',
  imports: [ZdKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      aria-label="Search docs"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K /"
      (click)="searchRequested.emit($event.currentTarget)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <span class="text">Search docs</span>
      <kbd zdKbd size="sm" aria-hidden="true">{{ shortcut() }}</kbd>
    </button>
  `,
  styles: `
    button {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      box-sizing: border-box;
      min-inline-size: 13.75rem;
      block-size: 2.5rem;
      padding: 0 0.5rem 0 0.75rem;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-md);
      background: var(--docs-surface-raised);
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
      cursor: pointer;
    }

    button:hover {
      border-color: var(--docs-border-strong);
    }

    svg {
      inline-size: 1rem;
      block-size: 1rem;
    }

    .text {
      flex: 1;
      text-align: start;
    }

    kbd {
      font-family: var(--docs-font-mono);
    }

    @media (max-width: 58rem) {
      button {
        justify-content: center;
        inline-size: 2.75rem;
        min-inline-size: 0;
        block-size: 2.75rem;
        padding: 0;
        background: var(--docs-surface);
        color: var(--docs-text);
      }

      svg {
        inline-size: 1.125rem;
        block-size: 1.125rem;
      }

      .text,
      kbd {
        display: none;
      }
    }
  `,
})
export class DocsSearchButtonComponent {
  private readonly document = inject(DOCUMENT);

  /** Emits the trigger element so focus can return to it when search closes. */
  readonly searchRequested = output<EventTarget | null>();

  protected readonly shortcut = signal('Ctrl K');

  constructor() {
    afterNextRender(() => {
      if (/Mac|iPhone|iPad/.test(this.document.defaultView?.navigator.platform ?? ''))
        this.shortcut.set('⌘K');
    });
  }
}
