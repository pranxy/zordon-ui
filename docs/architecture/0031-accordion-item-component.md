# ADR 0031: Accordion item owns its heading, trigger and panel

Status: Accepted. Date: 2026-12-29.

This supersedes these parts of [ADR 0018](0018-accordion-aria-composition.md): headings,
triggers and panels written by the consumer, the public panel reference, panel event isolation, and the
separate-component rule for nested groups. Angular Aria still owns expansion and keyboard behavior.
The exit timing in [ADR 0028](0028-accordion-exit-animation.md) also stays.

## Context

One accordion section takes four elements and a manual reference between two of them:

```html
<zd-accordion-item>
  <h3 zdAccordionHeading>
    <button zdAccordionTrigger id="returns-trigger" [panel]="returns.aria">Returns</button>
  </h3>
  <zd-accordion-panel #returns="zdAccordionPanel" id="returns-panel"><p>…</p></zd-accordion-panel>
</zd-accordion-item>
```

Every section repeats this structure, and the wiring can be wrong. `panel.aria` also exposes a
developer-preview Angular Aria type in our public API. Items have no border, so each consumer writes
the same one.

Opening also flickers. That could be fixed without changing the API, so it is not a reason for this
decision.

## Decision

- `zd-accordion` and `zd-accordion-item` are the whole structure. The item renders the heading, button
  and panel, connects them, and generates their IDs.
- The heading is a string input, or projected `[zdAccordionHeading]` content. Panel content is
  projected, or lazy through `ng-template[zdAccordionContent]`. `[zdAccordionActions]` places controls
  beside the heading button. Heading and actions are plain projection attributes without a directive.
- The group owns what sections share: heading level, indicator and variant. The item owns its own
  heading, state and content.
- Headings stay native. The item renders `h2` to `h6` from the group's `headingLevel`.
- The library draws a border by default. `variant` joins or separates the items, and `classes` adds
  consumer classes to the heading and content. Border, heading weight and content padding are in
  `@layer components`, so Tailwind utilities override them.
- The old directives and `zd-accordion-panel` are removed without a deprecation period. The package has
  not been published.

## Alternatives considered

- **Keep the parts and add a shorthand item.** Two ways to write the same thing, both to maintain.
- **Fix only the animation.** Smaller, but the repetition, wiring and exposed Aria type stay.
- **Build on native `<details>`.** Collapse already does this. It has no arrow-key movement, lazy
  content or group commands.
- **Data-driven `[items]`, as in Tabs.** Accordion content is usually written in the template, and `@for`
  already covers lists.

## Consequences

- Consumers can no longer put attributes, directives or listeners on the heading or button, such as a
  tooltip or a test ID. They also lose per-item indicators and custom trigger and panel IDs.
- An `id` on the item replaces the panel ID for links, and works while the section is closed.
  `focus()` on the item replaces focusing the button by ID.
- Classes passed through `classes` need global CSS or utilities. A consumer component's scoped styles
  do not reach elements that the library renders.
- Joined corners need the items to be siblings, not each wrapped in another element.
- Accordions can be nested inline, because Angular Aria 22 registers triggers through dependency
  injection. A nested group needs its own `headingLevel`.
- Events from panel content bubble normally.
- Collapse stays the choice for a single disclosure or for use without JavaScript.

## References

- [Implementation plan and measurements](../../adrs/work/accordion.md)
