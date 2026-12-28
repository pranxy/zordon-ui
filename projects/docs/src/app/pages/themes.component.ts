import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ZdAlert } from '@pranxy/zordon-ui/alert';
import { ZdBadge } from '@pranxy/zordon-ui/badge';
import { ZdButton } from '@pranxy/zordon-ui/button';
import { ZdCard, ZdCardBody, ZdCardTitle } from '@pranxy/zordon-ui/card';
import { ZdCheckbox } from '@pranxy/zordon-ui/checkbox';
import { ZdProgress } from '@pranxy/zordon-ui/progress';
import { ZdTabs, type ZdTabItem } from '@pranxy/zordon-ui/tabs';
import { ZdTextInput } from '@pranxy/zordon-ui/text-input';
import { ZdToggle } from '@pranxy/zordon-ui/toggle';

import {
  applyCode,
  colorScheme,
  customCode,
  darkCode,
  enableCode,
  flagColumns,
  flagRows,
  runtimeCode,
  themes,
  type DocsPreviewTheme,
} from '../content/themes.content';
import {
  DocsApiTableComponent,
  DocsCodeBlockComponent,
  DocsPageHeaderComponent,
  DocsSectionComponent,
} from '../ui';
import { ShowcaseStylesComponent } from './showcase-styles.component';

@Component({
  selector: 'docs-themes-page',
  imports: [
    DocsApiTableComponent,
    DocsCodeBlockComponent,
    DocsPageHeaderComponent,
    DocsSectionComponent,
    RouterLink,
    ShowcaseStylesComponent,
    ZdAlert,
    ZdBadge,
    ZdButton,
    ZdCard,
    ZdCardBody,
    ZdCardTitle,
    ZdCheckbox,
    ZdProgress,
    ZdTabs,
    ZdTextInput,
    ZdToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-showcase-styles />
    <article class="docs-prose" aria-labelledby="page-title">
      <docs-page-header
        heading="Themes & dark mode"
        description="Zordon UI has no theme of its own. Components read daisyUI’s color, radius and size tokens, so any daisyUI theme restyles every component at once."
      />

      <docs-section id="picker" heading="Try a theme">
        <p docsSectionActions class="available">
          {{ themes.length }} of daisyUI’s 35 built-in themes ·
          <a href="https://daisyui.com/docs/themes/">See all</a>
        </p>
        <fieldset>
          <legend class="docs-visually-hidden">Theme</legend>
          @for (option of themes; track option) {
            <label class="theme" [attr.data-theme]="option">
              <input
                type="radio"
                name="preview-theme"
                class="docs-visually-hidden"
                [value]="option"
                [checked]="option === theme()"
                (change)="theme.set(option)"
              />
              <span class="swatches" aria-hidden="true">
                <span class="primary"></span><span class="secondary"></span
                ><span class="accent"></span><span class="neutral"></span>
              </span>
              {{ option }}
            </label>
          }
        </fieldset>

        <div class="preview" role="group" aria-label="Theme preview" [attr.data-theme]="theme()">
          <div zdCard variant="border">
            <div zdCardBody>
              <span class="note">Active theme</span>
              <span class="active" role="status">{{ theme() }}</span>
              <span class="note mono">color-scheme: {{ scheme() }}</span>
            </div>
          </div>
          <div zdCard variant="border">
            <div zdCardBody class="buttons">
              <button zdButton type="button" color="primary" size="sm">Primary</button>
              <button zdButton type="button" color="secondary" size="sm">Secondary</button>
              <button zdButton type="button" color="accent" size="sm">Accent</button>
              <button zdButton type="button" color="neutral" size="sm">Neutral</button>
              <button zdButton type="button" variant="outline" size="sm">Outline</button>
              <button zdButton type="button" variant="ghost" size="sm">Ghost</button>
            </div>
          </div>
          <div zdCard variant="border">
            <div zdCardBody>
              <label class="field">
                Email
                <input zdTextInput type="email" placeholder="you@example.com" autocomplete="off" />
              </label>
              <label class="choice">
                Notifications <input zdToggle type="checkbox" color="primary" checked />
              </label>
              <label class="choice start">
                <input zdCheckbox type="checkbox" color="secondary" checked /> Remember me
              </label>
            </div>
          </div>
          <div zdCard variant="border">
            <div zdCardBody>
              <zd-alert color="info">Info: a new version is available.</zd-alert>
              <zd-alert color="success">Success: changes saved.</zd-alert>
              <zd-alert color="warning">Warning: storage almost full.</zd-alert>
              <zd-alert color="error">Error: upload failed.</zd-alert>
            </div>
          </div>
          <div zdCard variant="border">
            <div zdCardBody>
              <zd-tabs
                label="Sample tabs"
                [items]="tabs"
                [activeId]="tab()"
                (activeIdChange)="tab.set($event)"
              />
              <zd-progress label="Build" color="primary" [value]="70" />
              <zd-progress label="Tests" color="accent" [value]="42" />
            </div>
          </div>
          <div zdCard variant="border">
            <div zdCardBody>
              <h3 zdCardTitle>Weekly digest <span zdBadge color="secondary">new</span></h3>
              <span class="note">A summary of new releases every Monday.</span>
              <button zdButton type="button" color="neutral" size="sm">Subscribe</button>
            </div>
          </div>
        </div>

        <docs-code-block label="src/index.html" language="html" [code]="htmlCode()" />
      </docs-section>

      <docs-section
        id="enable"
        heading="Enable themes"
        description="List the themes you ship in the daisyUI plugin. Only listed themes end up in your CSS."
      >
        <docs-code-block label="src/styles.css" language="css" [code]="enableCode" />
        <docs-api-table caption="Theme flags" [columns]="flagColumns" [rows]="flagRows" />
      </docs-section>

      <docs-section id="apply" heading="Apply a theme">
        <p docsSectionIntro class="docs-lead">
          Set <code>data-theme</code> on <code>&lt;html&gt;</code>, or on any element to theme just
          that part of the page. Themes nest.
        </p>
        <docs-code-block label="index.html" language="html" [code]="applyCode" />
      </docs-section>

      <docs-section id="runtime" heading="Switch at runtime">
        <p docsSectionIntro class="docs-lead">
          <code>[zdThemeController]</code> gives native selects, radios, checkboxes and buttons a
          shared theme. It can remember the choice and apply it to the whole document. See
          <a routerLink="/components/theme-controller">Theme Controller</a>.
        </p>
        <docs-code-block label="theme-picker.html" language="html" [code]="runtimeCode" />
      </docs-section>

      <docs-section id="dark" heading="Dark mode">
        <p docsSectionIntro class="docs-lead">
          With <code>--prefersdark</code>, dark mode follows the system. To let people override it,
          add a toggle and store their choice. With server rendering, also apply the stored theme in
          a small inline script in <code>index.html</code>, so the page never flashes the wrong one.
        </p>
        <docs-code-block label="dark-mode.html" language="html" [code]="darkCode" />
      </docs-section>

      <docs-section id="custom" heading="Create a custom theme">
        <p docsSectionIntro class="docs-lead">
          Define a theme with daisyUI’s theme plugin. See
          <a routerLink="/docs/tokens">Design tokens</a> for the variables you can set.
        </p>
        <docs-code-block label="src/styles.css" language="css" [code]="customCode" />
      </docs-section>
    </article>
  `,
  styles: `
    .available {
      color: var(--docs-muted-text);
      font-size: var(--docs-text-sm);
    }

    fieldset {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(7.75rem, 1fr));
      gap: 0.625rem;
      margin: 0;
      padding: 0;
      border: 0;
    }

    .theme {
      position: relative;
      display: grid;
      gap: 0.625rem;
      padding: 0.75rem;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-lg);
      background: var(--docs-surface);
      color: var(--docs-text);
      font-size: var(--docs-text-sm);
      font-weight: var(--docs-weight-semibold);
      cursor: pointer;
    }

    .theme:has(:checked) {
      outline: 2px solid var(--docs-accent);
      outline-offset: 2px;
    }

    .theme:has(:focus-visible) {
      outline: 3px solid var(--docs-text);
      outline-offset: 2px;
    }

    .swatches {
      display: flex;
      gap: 0.25rem;
    }

    .swatches > span {
      inline-size: 1.125rem;
      block-size: 1.125rem;
      border-radius: var(--docs-radius-xs);
    }

    .primary {
      background: var(--color-primary);
    }

    .secondary {
      background: var(--color-secondary);
    }

    .accent {
      background: var(--color-accent);
    }

    .neutral {
      background: var(--color-neutral);
    }

    .preview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      gap: 0.875rem;
      padding: 1.25rem;
      border: 1px solid var(--docs-border);
      border-radius: 1.25rem;
      background: var(--docs-surface-raised);
      color: var(--docs-text);
    }

    [zdCard] {
      border-color: var(--docs-border);
      background: var(--docs-surface);
    }

    [zdCardBody] {
      gap: 0.625rem;
      padding: 1.125rem;
      font-size: var(--docs-text-sm);
    }

    [zdCardTitle] {
      justify-content: space-between;
      font-size: 1.0625rem;
    }

    .note {
      color: var(--docs-muted-text);
      font-size: var(--docs-text-xs);
    }

    .mono {
      font-family: var(--docs-font-mono);
    }

    .active {
      font-size: 1.875rem;
      font-weight: var(--docs-weight-bold);
      line-height: 1.2;
    }

    .buttons {
      flex-flow: row wrap;
      align-content: flex-start;
    }

    .field {
      display: grid;
      gap: 0.375rem;
      font-size: var(--docs-text-xs);
      font-weight: var(--docs-weight-semibold);
    }

    .field input {
      inline-size: 100%;
    }

    .choice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .start {
      justify-content: flex-start;
    }
  `,
})
export class ThemesPageComponent {
  protected readonly themes = themes;
  protected readonly theme = signal<DocsPreviewTheme>('cupcake');
  protected readonly scheme = computed(() => colorScheme(this.theme()));
  protected readonly htmlCode = computed(() => `<html data-theme="${this.theme()}">`);

  protected readonly tabs: readonly ZdTabItem[] = [
    { id: 'code', label: 'Code', content: 'Source files' },
    { id: 'preview', label: 'Preview', content: 'Rendered result' },
    { id: 'api', label: 'API', content: 'Inputs and outputs' },
  ];
  protected readonly tab = signal('code');

  protected readonly enableCode = enableCode;
  protected readonly flagColumns = flagColumns;
  protected readonly flagRows = flagRows;
  protected readonly applyCode = applyCode;
  protected readonly runtimeCode = runtimeCode;
  protected readonly darkCode = darkCode;
  protected readonly customCode = customCode;
}
