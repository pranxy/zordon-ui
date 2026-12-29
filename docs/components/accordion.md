# Accordion

`@pranxy/zordon-ui/accordion` exports `ZdAccordion`, `ZdAccordionItem` and `ZdAccordionContent`, and the
types `ZdAccordionIndicator`, `ZdAccordionVariant`, `ZdAccordionHeadingLevel` and
`ZdAccordionItemClasses`. Each item renders its heading, button and panel. Angular Aria owns expansion,
arrow-key movement, disabled behavior and the link between button and panel.

```html
<zd-accordion aria-label="Account settings" [multiExpandable]="false">
  <zd-accordion-item heading="Account" [(expanded)]="accountOpen">
    <p>Server-rendered account information.</p>
  </zd-accordion-item>
  <zd-accordion-item id="billing" preserveContent>
    <span zdAccordionHeading>Billing <span zdBadge>New</span></span>
    <button zdAccordionActions zdButton type="button" size="sm">Edit</button>
    <ng-template zdAccordionContent><app-billing-editor /></ng-template>
  </zd-accordion-item>
</zd-accordion>
```

## Public contract

| Part                              | Inputs and state                                                                                                                                                                                 | Methods                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `zd-accordion`                    | `multiExpandable` true, `indicator` (`arrow`, `plus`, `none`), `variant` (`joined`, `separated`), `[headingLevel]` 3 (a number from 2 to 6), `disabled` false, `softDisabled` true, `wrap` false | `expandAll()`, `collapseAll()`                  |
| `zd-accordion-item`               | `heading`, `[(expanded)]` false, `disabled` false, `preserveContent` false, `classes` (`{ heading?, content? }`)                                                                                 | `expand()`, `collapse()`, `toggle()`, `focus()` |
| `[zdAccordionHeading]`            | Replaces `heading` with your own markup. It renders inside the button, so it must not contain controls or headings                                                                               |                                                 |
| `[zdAccordionActions]`            | Buttons or links beside the heading. They do not open or close the section                                                                                                                       |                                                 |
| `ng-template[zdAccordionContent]` | Content that is created when the section opens. A direct child of the item                                                                                                                       |                                                 |

`zdAccordionHeading` and `zdAccordionActions` are plain attributes, with nothing to import. To open a
section by default, use `[expanded]="true"`.

## State

By default several sections can be open. Set `[multiExpandable]="false"` for one at a time; the open
section can still be closed. `expandAll()` only works when several can be open. Disabled sections stay
focusable by default, so that people can find them. `[softDisabled]="false"` skips them. Disabling a
section does not close it.

`[(expanded)]` keeps your signal in sync, but it does not close other sections when you set it. In
one-at-a-time groups use `expand()`, or keep at most one signal true. The methods work after the first
render. If you close a section that contains the focus, call the item's `focus()`.

## Keyboard and accessibility

- Enter and Space toggle, the up and down arrows move between sections, and Home and End go to the first
  and last. `wrap` continues from one end to the other.
- Headings are native `h2` to `h6`. Set `[headingLevel]` to fit the page, and one deeper for a nested group.
- Name the group with `aria-label` or `aria-labelledby`. It has `role="group"`.
- The whole heading row is clickable. Header actions follow the heading button in the tab order.
- Closing content becomes inert at once and is hidden when the animation ends. Reduced motion skips the
  animation.

You can put one accordion directly inside another. Their state and arrow keys stay separate.

## Lazy content

Content written directly in an item always exists, and is part of the server HTML. Content in a
`zdAccordionContent` template is created when the section opens and destroyed after it closes.
`preserveContent` keeps it, with its state, after the first opening. Turning `preserveContent` off while
the section is closed destroys it.

## Links to a section

Put an `id` on the item. A link to it works while the section is closed, because the heading is always
visible. To open the section as well, call `expand()` when the route fragment changes. In one-at-a-time
groups this can close a section above and move the page, so scroll to the item afterwards.

## Styling

Compile `collapse`, `collapse-open`, `collapse-close`, `collapse-title`, `collapse-content`,
`collapse-arrow` and `collapse-plus`. The configured daisyUI prefix applies to all of them.

The default border, heading weight, content spacing and the gap between separated items are in
`@layer components`, so Tailwind utilities override them:

```html
<zd-accordion-item
  heading="Current plan"
  class="border-2 border-primary"
  [classes]="{ heading: 'bg-primary/10 font-normal', content: 'pt-3 pb-6' }"
></zd-accordion-item>
```

`classes` needs utilities or global CSS. Your component's scoped styles do not reach elements that the
library renders. Headings are native, so your own global `h3` rules apply to them, and win over utilities
when they are outside a cascade layer. Joined corners need the items to be siblings, not each wrapped in another element.
Content that extends beyond an open section is clipped.

## Without JavaScript

Use [Collapse](collapse.md) on native `<details name="account">` elements. Matching names keep one open
at a time. It has no arrow-key movement or lazy content.

## Moving from the earlier parts

`ZdAccordionHeading`, `ZdAccordionTrigger` and `ZdAccordionPanel` were removed before the first release.

```html
<!-- Before -->
<section zdAccordion aria-label="Orders">
  <zd-accordion-item indicator="plus">
    <h3 zdAccordionHeading>
      <button zdAccordionTrigger id="returns-trigger" [panel]="returns.aria" [(expanded)]="open">
        Returns
      </button>
    </h3>
    <zd-accordion-panel #returns="zdAccordionPanel" id="returns" [preserveContent]="true">
      <ng-template zdAccordionContent>…</ng-template>
    </zd-accordion-panel>
  </zd-accordion-item>
</section>

<!-- After -->
<zd-accordion aria-label="Orders" indicator="plus">
  <zd-accordion-item id="returns" heading="Returns" [(expanded)]="open" preserveContent>
    <ng-template zdAccordionContent>…</ng-template>
  </zd-accordion-item>
</zd-accordion>
```

- Headings are now `h3` by default. Set `[headingLevel]` on the group if yours were not.
- Move classes on the old heading or panel to `classes`.
- `indicator` moves to the group. For the old `custom`, use `none` and draw your own in `zdAccordionHeading`.
- Remove your own item borders, or keep them with utilities on the item.
- Events from the content now bubble to ancestors.
- Attributes, directives and listeners can no longer go on the button, heading element or panel.

See the [accessibility review](accordion-accessibility-review.md), [visual matrix](accordion-visual-matrix.md),
[ADR 0031](../architecture/0031-accordion-item-component.md) and [ADR 0028](../architecture/0028-accordion-exit-animation.md).
