import {
  ZdAccordion,
  ZdAccordionItem,
  type ZdAccordionHeadingLevel,
  type ZdAccordionIndicator,
  type ZdAccordionItemClasses,
  type ZdAccordionVariant,
} from '@pranxy/zordon-ui/accordion';
declare const group: ZdAccordion;
declare const item: ZdAccordionItem;
group.expandAll();
group.collapseAll();
item.toggle();
item.focus();
const expanded: boolean = item.expanded();
const level: ZdAccordionHeadingLevel = 2;
const variant: ZdAccordionVariant = 'separated';
const classes: ZdAccordionItemClasses = { heading: 'bg-base-200' };
// @ts-expect-error A section heading is never the page's h1.
const invalidLevel: ZdAccordionHeadingLevel = 1;
// @ts-expect-error Only supported indicator names are accepted.
const invalidIndicator: ZdAccordionIndicator = 'chevron';
void expanded;
void level;
void variant;
void classes;
void invalidLevel;
void invalidIndicator;
