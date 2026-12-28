import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';

import type { CatalogueEntry } from '../../content/component-catalogue';
import { componentReferences } from '../../content/component-reference';
import { DocsCategoryGlyphComponent } from './category-glyph.component';

/** Catalogue card: category glyph, name and selector. Without a reference page it isn't a link. */
@Component({
  selector: 'docs-component-card',
  imports: [DocsCategoryGlyphComponent, NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (entry().path; as path) {
      <a class="card docs-card-link" [routerLink]="path">
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else {
      <div class="card soon"><ng-container [ngTemplateOutlet]="content" /></div>
    }
    <ng-template #content>
      <docs-category-glyph [category]="entry().category" />
      <span class="text">
        <span class="name">{{ entry().name }}</span>
        <span class="selector">{{ selector() ?? 'Coming soon' }}</span>
      </span>
    </ng-template>
  `,
  styles: `
    :host {
      display: grid;
      min-inline-size: 0;
    }

    .card {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      min-inline-size: 0;
      padding: 0.75rem;
      border-radius: var(--docs-radius-lg);
    }

    .soon {
      border: 1px dashed var(--docs-border-strong);
    }

    .text {
      display: grid;
      min-inline-size: 0;
    }

    .name {
      font-size: 0.9375rem;
      font-weight: var(--docs-weight-semibold);
    }

    .selector {
      overflow: hidden;
      color: var(--docs-muted-text);
      font-family: var(--docs-font-mono);
      font-size: 0.75rem;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .soon .selector {
      font-family: inherit;
    }
  `,
})
export class DocsComponentCardComponent {
  readonly entry = input.required<CatalogueEntry>();
  protected readonly selector = computed(() =>
    this.entry().path ? componentReferences[this.entry().id]?.[0] : undefined,
  );
}
