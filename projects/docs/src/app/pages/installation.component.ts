import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ZdButton } from '@pranxy/zordon-ui/button';

import {
  firstComponent,
  installCommands,
  nextSteps,
  postcssConfig,
  stylesheet,
  troubleshooting,
} from '../content/installation.content';
import {
  DocsCalloutComponent,
  DocsCodeBlockComponent,
  DocsCodeTabsComponent,
  DocsExampleComponent,
  DocsFaqComponent,
  DocsLinkCardsComponent,
  DocsPageHeaderComponent,
  DocsSectionComponent,
  DocsStepComponent,
  DocsStepsComponent,
} from '../ui';

@Component({
  selector: 'docs-installation-page',
  imports: [
    DocsCalloutComponent,
    DocsCodeBlockComponent,
    DocsCodeTabsComponent,
    DocsExampleComponent,
    DocsFaqComponent,
    DocsLinkCardsComponent,
    DocsPageHeaderComponent,
    DocsSectionComponent,
    DocsStepComponent,
    DocsStepsComponent,
    ZdButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="docs-prose" aria-labelledby="page-title">
      <docs-page-header
        heading="Installation"
        description="Add Zordon UI to an Angular app in four steps. The components render daisyUI’s classes, so Tailwind CSS and daisyUI do most of the styling."
      />

      <docs-callout>
        <h2 id="requirements">Requirements</h2>
        <p>Angular 22, Tailwind CSS 4.1 or later and daisyUI 5.8.3 or later.</p>
      </docs-callout>

      <docs-steps>
        <docs-step id="install" heading="Install the packages">
          <ng-container docsStepLead>
            Zordon UI is a runtime dependency. Tailwind CSS, its PostCSS plugin and daisyUI are
            build-time dependencies.
          </ng-container>
          <docs-code-tabs
            label="Package manager"
            persistKey="zordon-docs-package-manager"
            [files]="installCommands"
          />
          <!-- TODO: remove this note when the first version is published. -->
          <docs-callout variant="warning">
            <strong>Not on npm yet.</strong> The first version of
            <code>@pranxy/zordon-ui</code> hasn’t been published, so the first command fails until
            then.
          </docs-callout>
        </docs-step>

        <docs-step id="postcss" heading="Configure PostCSS">
          <ng-container docsStepLead>
            Create <code>.postcssrc.json</code> in the project root so the Angular CLI runs
            Tailwind.
          </ng-container>
          <docs-code-block label=".postcssrc.json" language="json" [code]="postcssConfig" />
        </docs-step>

        <docs-step id="styles" heading="Add Tailwind and daisyUI to your styles">
          <ng-container docsStepLead>
            Import Tailwind, load the daisyUI plugin, and list the daisyUI classes your components
            use so Tailwind generates them.
          </ng-container>
          <docs-code-block label="src/styles.css" language="css" [code]="stylesheet" />
          <docs-callout variant="warning">
            <strong>Don’t skip <code>&#64;source inline</code>.</strong> Tailwind only generates
            classes it finds in your sources, and the components build theirs at runtime. Without
            it, they render unstyled. Every component page lists its classes.
          </docs-callout>
        </docs-step>

        <docs-step id="use" heading="Use a component">
          <ng-container docsStepLead>
            Add the component to a standalone component’s <code>imports</code> and use it in the
            template.
          </ng-container>
          <docs-example
            surface="plain"
            label="src/app/app.ts"
            language="ts"
            [code]="firstComponent"
          >
            <button zdButton color="primary" type="button">Hello daisyUI</button>
          </docs-example>
        </docs-step>
      </docs-steps>

      <docs-section id="troubleshooting" heading="Troubleshooting">
        <docs-faq [items]="troubleshooting" />
      </docs-section>

      <docs-section id="next" heading="Next steps">
        <docs-link-cards [cards]="nextSteps" />
      </docs-section>
    </article>
  `,
  styles: `
    docs-callout h2 {
      font-family: inherit;
      font-size: 0.9375rem;
      font-weight: var(--docs-weight-semibold);
      letter-spacing: 0;
    }
  `,
})
export class InstallationPageComponent {
  protected readonly installCommands = installCommands;
  protected readonly postcssConfig = postcssConfig;
  protected readonly stylesheet = stylesheet;
  protected readonly firstComponent = firstComponent;
  protected readonly troubleshooting = troubleshooting;
  protected readonly nextSteps = nextSteps;
}
