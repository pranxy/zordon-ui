import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { DocsCodeBlockComponent } from './code-block.component';
import { DocsCodeTabsComponent, type DocsCodeFile } from './code-tabs.component';
import type { CodeLanguage } from './highlight';

/**
 * A live preview (projected content) attached to the code that produces it.
 * Pass `code` + `label` for one snippet, or `files` for tabbed snippets.
 */
@Component({
  selector: 'docs-example',
  imports: [DocsCodeBlockComponent, DocsCodeTabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.plain]': "surface() === 'plain'" },
  template: `
    <div class="preview">
      <ng-content />
    </div>
    @if (files(); as tabbed) {
      <docs-code-tabs [files]="tabbed" [label]="label() + ' files'" />
    } @else if (code(); as snippet) {
      <docs-code-block [code]="snippet" [language]="language()" [label]="label()" />
    }
  `,
  styles: `
    :host {
      --docs-code-frame-border: 0;
      --docs-code-frame-radius: 0;
      display: block;
      min-inline-size: 0;
      overflow: hidden;
      /* A docs-section card draws the frame itself and flattens this one. */
      border: var(--docs-example-border, 1px solid var(--docs-border));
      border-radius: var(--docs-example-radius, 1rem);
      background: var(--docs-code-bg);
      /* Keeps the dark panel from showing through the translucent border. */
      background-clip: padding-box;
    }

    .preview {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-block-size: 6rem;
      padding: 1.75rem 1.25rem;
      background:
        radial-gradient(circle, var(--docs-border) 1px, transparent 1px) 0 0 / 1rem 1rem,
        var(--docs-surface);
      color: var(--docs-text);
    }

    :host(.plain) .preview {
      background: var(--docs-surface-raised);
    }
  `,
})
export class DocsExampleComponent {
  readonly code = input<string>();
  readonly files = input<readonly DocsCodeFile[]>();
  readonly language = input<CodeLanguage>('html');
  /** Filename shown in the code header, e.g. "colors.html". */
  readonly label = input.required<string>();
  readonly surface = input<'plain' | 'dotted'>('dotted');
}
