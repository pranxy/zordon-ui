import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Loads the daisyUI themes and classes the theme showcases render. Shared by the Home and Themes pages. */
@Component({
  selector: 'docs-showcase-styles',
  template: '',
  styleUrls: [
    './styles/showcase-themes-1.css',
    './styles/showcase-themes-2.css',
    './styles/showcase-feedback.daisy.css',
    './styles/showcase-choices.daisy.css',
    './styles/showcase-fields.daisy.css',
    './styles/showcase-select.daisy.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
})
export class ShowcaseStylesComponent {}
