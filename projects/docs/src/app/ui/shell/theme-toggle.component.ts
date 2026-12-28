import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';

import { writePreference } from '../services/preferences';

type DocsTheme = 'dark' | 'light';

/** Also read by the inline script in index.html, which applies the theme before first paint. */
const THEME_KEY = 'zordon-docs-theme';

/**
 * Light/dark switch. The inline script in index.html has already put the saved or system theme on
 * `<html>`, so the icon follows that attribute in CSS and only the label waits for hydration.
 */
@Component({
  selector: 'docs-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="docs-icon-button"
      [attr.aria-label]="theme() === 'light' ? 'Switch to dark mode' : 'Switch to light mode'"
      (click)="toggle()"
    >
      <svg class="moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg class="sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        />
      </svg>
    </button>
  `,
  styles: `
    .sun,
    :host-context(:root[data-theme='dark']) .moon {
      display: none;
    }

    :host-context(:root[data-theme='dark']) .sun {
      display: block;
    }
  `,
})
export class DocsThemeToggleComponent {
  private readonly document = inject(DOCUMENT);

  protected readonly theme = signal<DocsTheme>('light');

  constructor() {
    afterNextRender(() => {
      if (this.document.documentElement.dataset['theme'] === 'dark') this.theme.set('dark');
    });
  }

  protected toggle(): void {
    const theme = this.theme() === 'light' ? 'dark' : 'light';
    this.theme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    writePreference(this.document, THEME_KEY, theme);
  }
}
