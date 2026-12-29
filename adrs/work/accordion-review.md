# Accordion plan review

Two independent reviewers read the first draft of the [plan](accordion.md) and
[ADR 0031](../../docs/architecture/0031-accordion-item-component.md) on 2026-12-29. One tried to break
it, and one looked for unnecessary complexity. Both asked for changes.

| Finding                                                                          | Severity | Decision                                                                                                   |
| -------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| The extra animation wrapper is not needed; padding inside the region is enough   | Medium   | Accept. Confirmed in an Angular build in three engines                                                     |
| The ADR said the old parts cannot be fixed without the flicker                   | Medium   | Accept. The ADR now says the flicker is a separate problem                                                 |
| Unlayered defaults silently beat Tailwind utilities                              | Medium   | Accept. Defaults move to `@layer components`, with a browser check                                         |
| `role="heading"` breaks the native-heading rule, and the stated reason was false | Medium   | Accept. Headings are native. The complexity reviewer would have kept the role; the repository rule decides |
| The flicker test could not run against the old component                         | Medium   | Accept. It is now T1                                                                                       |
| The docs app would not compile between tasks                                     | Medium   | Accept. T2 moves the page and fixture                                                                      |
| Consumers lose the way to focus a section's button                               | Medium   | Accept. Add `focus()`                                                                                      |
| Variants had no layout check                                                     | Medium   | Accept. T3 shows them in the visual baselines                                                              |
| `plain` has no known use                                                         | Low      | Accept. Removed; a border utility now does the same                                                        |
| One flicker assertion could never fail                                           | Low      | Accept. Removed                                                                                            |
| Final checks repeated every task's checks                                        | Low      | Accept. Shortened                                                                                          |
| `ZdAccordionContent`'s Aria provider becomes dead code                           | Low      | Accept. Removal added to T2                                                                                |
| Some docs, losses and superseded parts were missing                              | Low      | Accept. Added                                                                                              |

Both reviewers read the revision the same day and answered **Clear**. Their remaining notes are in the
plan: undo daisyUI's hidden content on the body, fall back to `h3`, remove the fixture's own border, and
register the utilities that the docs-page check uses.

## Implementation review

Two independent reviewers read the finished work on 2026-12-29. The docs and plan reviewer answered
**Clear** with five small fixes, all accepted. The code reviewer asked for changes. Each code fix has a test
that failed first in Chromium, Firefox and WebKit.

| Finding                                                                       | Severity | Decision                                                  |
| ----------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| Reopening a section as its close ends could leave it open with a hidden panel | High     | Accept. The exit checks the state again before hiding     |
| Several header actions could squeeze the heading to nothing on narrow screens | Medium   | Accept. The actions column has a limit, so actions wrap   |
| The first fix for that let one wide action cut off the panel text             | Medium   | Accept. Replaced with `fit-content` on the actions column |
| Open content ignored a `visibility: hidden` ancestor                          | Low      | Accept. The body inherits visibility                      |

After the fixes the code reviewer answered **Clear**. One limit remains: in an item about 180px wide, a long
action that cannot wrap leaves no room for the heading.
