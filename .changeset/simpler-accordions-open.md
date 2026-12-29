---
'@pranxy/zordon-ui': minor
---

Simplify Accordion to two components. `zd-accordion-item` now renders its own heading, button and panel from a `heading` input or `zdAccordionHeading` content, with optional `zdAccordionActions` beside it. Items have a default border, and `variant` joins or separates them. Sections no longer jump when they open, and accordions can be nested directly.

Breaking: `ZdAccordionHeading`, `ZdAccordionTrigger`, `ZdAccordionPanel` and the `custom` indicator are removed, `[zdAccordion]` becomes `<zd-accordion>`, and `indicator` moves from the item to the group. See the Accordion guide for a before and after example.
