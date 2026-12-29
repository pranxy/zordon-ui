import {
  AccordionContent,
  AccordionGroup,
  AccordionPanel,
  AccordionTrigger,
} from '@angular/aria/accordion';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ZdClassNames, ZdIdGenerator } from '@pranxy/zordon-ui';

export type ZdAccordionIndicator = 'arrow' | 'plus' | 'none';
export type ZdAccordionVariant = 'joined' | 'separated';
export type ZdAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Classes added to the parts an item renders itself. */
export interface ZdAccordionItemClasses {
  /** The `h2` to `h6` that holds the button. */
  readonly heading?: string;
  /** The padded element around the item's content. */
  readonly content?: string;
}

/** A group of sections. It owns what they share; Angular Aria owns expansion and keyboard movement. */
@Component({
  selector: 'zd-accordion',
  exportAs: 'zdAccordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    { directive: AccordionGroup, inputs: ['multiExpandable', 'disabled', 'softDisabled', 'wrap'] },
  ],
  host: { 'role': 'group', '[attr.data-variant]': 'variant()' },
  styles: `
    /* Layered, so consumer utilities win. */
    @layer components {
      :host {
        display: block;
      }
      :host([data-variant='separated']) {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `,
  template: '<ng-content />',
})
export class ZdAccordion {
  readonly indicator = input<ZdAccordionIndicator>('arrow');
  /** Level of every section heading. Choose the one that fits the page around the group. */
  readonly headingLevel = input<ZdAccordionHeadingLevel>(3);
  readonly variant = input<ZdAccordionVariant>('joined');
  private readonly group = inject(AccordionGroup);

  expandAll(): void {
    this.group.expandAll();
  }
  collapseAll(): void {
    this.group.collapseAll();
  }
}

/** Marks content that is created when its section opens. A direct child of the item. */
@Directive({ selector: 'ng-template[zdAccordionContent]' })
export class ZdAccordionContent {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** One section: a native heading with its button, optional header actions, and a panel. */
@Component({
  selector: 'zd-accordion-item',
  exportAs: 'zdAccordionItem',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AccordionContent, AccordionPanel, AccordionTrigger, NgTemplateOutlet],
  host: {
    '[class]': 'hostClasses()',
    '[attr.data-expanded]': 'expanded()',
    '[attr.data-indicator]': 'group.indicator()',
    '[attr.data-variant]': 'group.variant()',
  },
  styleUrl: './accordion.css',
  template: `
    <ng-template #button>
      <button
        ngAccordionTrigger
        type="button"
        class="zd-accordion-trigger"
        [id]="id + '-trigger'"
        [panel]="panel"
        [disabled]="disabled()"
        [expanded]="expanded()"
        (expandedChange)="expanded.set($event)"
        (click)="activate($event)"
      >
        <ng-content select="[zdAccordionHeading]">{{ heading() }}</ng-content>
      </button>
    </ng-template>
    @switch (group.headingLevel()) {
      @case (2) {
        <h2 class="zd-accordion-heading" [class]="headingClasses()">
          <ng-container [ngTemplateOutlet]="button" />
        </h2>
      }
      @case (4) {
        <h4 class="zd-accordion-heading" [class]="headingClasses()">
          <ng-container [ngTemplateOutlet]="button" />
        </h4>
      }
      @case (5) {
        <h5 class="zd-accordion-heading" [class]="headingClasses()">
          <ng-container [ngTemplateOutlet]="button" />
        </h5>
      }
      @case (6) {
        <h6 class="zd-accordion-heading" [class]="headingClasses()">
          <ng-container [ngTemplateOutlet]="button" />
        </h6>
      }
      @default {
        <h3 class="zd-accordion-heading" [class]="headingClasses()">
          <ng-container [ngTemplateOutlet]="button" />
        </h3>
      }
    }
    <div class="zd-accordion-actions"><ng-content select="[zdAccordionActions]" /></div>
    <div
      ngAccordionPanel
      #panel="ngAccordionPanel"
      class="zd-accordion-region"
      [id]="id + '-panel'"
      [hidden]="!presenting()"
    >
      <!-- Empty: satisfies Aria's development check. Its deferred content cannot render on the
           server or stay through the closing animation, so the item renders the content below. -->
      <ng-template ngAccordionContent />
      <div class="zd-accordion-body" [class]="contentClasses()">
        <ng-content />
        @if (content(); as content) {
          @if (presenting() || (preserveContent() && opened())) {
            <ng-container [ngTemplateOutlet]="content.template" />
          }
        }
      </div>
    </div>
  `,
})
export class ZdAccordionItem {
  /** Heading text. Project `[zdAccordionHeading]` instead for icons, badges or other markup. */
  readonly heading = input('');
  readonly expanded = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Keeps `zdAccordionContent` and its state after the first opening, instead of recreating it. */
  readonly preserveContent = input(false, { transform: booleanAttribute });
  readonly classes = input<ZdAccordionItemClasses>({});

  protected readonly group = inject(ZdAccordion);
  protected readonly id = inject(ZdIdGenerator).next('accordion');
  protected readonly content = contentChild(ZdAccordionContent, { descendants: false });
  /** True from opening until the closing animation ends. */
  protected readonly presenting = linkedSignal<boolean, boolean>({
    source: this.expanded,
    computation: (expanded, previous) => expanded || (previous?.value ?? false),
  });
  /** True once the section has been open. */
  protected readonly opened = signal(false);
  private readonly names = inject(ZdClassNames);
  protected readonly hostClasses = computed(() => {
    const indicator = this.group.indicator();
    return [
      'collapse',
      this.expanded() ? 'collapse-open' : 'collapse-close',
      ...(indicator === 'none' ? [] : [`collapse-${indicator}`]),
    ]
      .map(name => this.names.daisyUi(name))
      .join(' ');
  });
  protected readonly headingClasses = computed(
    () => `${this.names.daisyUi('collapse-title')} ${this.classes().heading ?? ''}`,
  );
  protected readonly contentClasses = computed(
    () => `${this.names.daisyUi('collapse-content')} ${this.classes().content ?? ''}`,
  );
  private readonly trigger = viewChild.required(AccordionTrigger);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    effect(() => {
      if (this.expanded()) this.opened.set(true);
    });
    afterRenderEffect(onCleanup => {
      if (this.expanded() || !untracked(this.presenting)) return;
      // Flush the new closed layout before reading the transition it starts.
      this.element.getBoundingClientRect();
      const transitions = (this.element.getAnimations?.() ?? []).filter(
        animation => (animation as CSSTransition).transitionProperty === 'grid-template-rows',
      );
      if (!transitions.length) {
        this.presenting.set(false);
        return;
      }
      let obsolete = false;
      onCleanup(() => {
        obsolete = true;
      });
      // A cancelled transition, such as when reduced motion turns on, also ends the exit.
      void Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
        // A click can reopen the section before the next render marks this exit obsolete.
        if (!obsolete && !this.expanded()) this.presenting.set(false);
      });
    });
  }

  expand(): void {
    this.trigger().expand();
  }
  collapse(): void {
    this.trigger().collapse();
  }
  toggle(): void {
    this.trigger().toggle();
  }
  /** Moves focus to the section's button. */
  focus(): void {
    this.trigger().element.focus();
  }

  /** Aria handles every click except trusted ones without pointer data (assistive technology). */
  protected activate(event: MouseEvent): void {
    if (
      event.isTrusted &&
      event.detail === 0 &&
      event.screenX === 0 &&
      event.screenY === 0 &&
      !event.defaultPrevented
    )
      this.toggle();
  }
}
