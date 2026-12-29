# Accordion rework plan

> **Status:** Complete
> **ADRs:** [0031](../../docs/architecture/0031-accordion-item-component.md); builds on [0018](../../docs/architecture/0018-accordion-aria-composition.md), [0028](../../docs/architecture/0028-accordion-exit-animation.md), [0002](../../docs/architecture/0002-component-api-and-composition.md)
> **Updated:** 2026-12-29

## Outcome and boundaries

- **Problem and target:** An accordion section needs four elements, a template reference and two IDs, has
  no default look, and flickers when it opens. Make a section one element, and make opening smooth.
- **In scope:** Replace the current `@pranxy/zordon-ui/accordion` parts, their tests and their docs.
- **Out of scope:** Collapse; an open-item model on the group; a separator input (use
  `classes.content`); progress indicators; a change to the `multiExpandable` default (stays `true`);
  content overflowing an open panel (clipped today, and still clipped).
- **Approach:** The item component renders the heading, Aria trigger and Aria panel. Padding moves to an
  element inside the panel, so the height can animate from zero.

## Public API

```html
<zd-accordion aria-label="Shipping questions" [multiExpandable]="false">
  <zd-accordion-item heading="Returns" [(expanded)]="returnsOpen">
    <p>Return any item within 30 days.</p>
  </zd-accordion-item>
  <zd-accordion-item id="billing" preserveContent [classes]="{ heading: 'bg-base-200' }">
    <span zdAccordionHeading>Billing <span zdBadge>New</span></span>
    <ng-template zdAccordionContent><app-billing-editor /></ng-template>
  </zd-accordion-item>
</zd-accordion>
```

| Surface                           | Contract                                                                                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `zd-accordion`, existing          | `multiExpandable` (true), `disabled`, `softDisabled` (true), `wrap`, `expandAll()`, `collapseAll()`                                                                            |
| `zd-accordion`, new               | `indicator` (`arrow`, `plus`, `none`), `[headingLevel]` (a number from 2 to 6, default 3), `variant` (`joined` by default, or `separated`). The host has `role="group"`        |
| `zd-accordion-item`               | `heading`, `[(expanded)]`, `disabled`, `preserveContent`, `classes` (`{ heading?, content? }`); `expand()`, `collapse()`, `toggle()`, `focus()`. Exported as `zdAccordionItem` |
| `[zdAccordionHeading]`            | Projected heading content, replacing `heading`. A plain selector with nothing to import. It renders inside the button, so it must not contain controls or headings             |
| `[zdAccordionActions]`            | Buttons or links beside the heading button. They do not toggle the section. A plain selector, like the heading                                                                 |
| `ng-template[zdAccordionContent]` | Lazy content. Moves from the panel to a direct child of the item                                                                                                               |

Removed: `ZdAccordionHeading`, `ZdAccordionTrigger`, `ZdAccordionPanel`, the item's `indicator`, and the
`custom` indicator (it behaved exactly like `none`). New types: `ZdAccordionVariant`,
`ZdAccordionHeadingLevel` and `ZdAccordionItemClasses`.

The item renders:

```html
<zd-accordion-item class="collapse collapse-open collapse-arrow">
  <h3 class="collapse-title"><button>Returns</button></h3>
  <!-- region: hidden and inert when closed, no padding -->
  <div role="region">
    <!-- body: collapse-content, the padding and classes.content -->
    <div class="collapse-content">…</div>
  </div>
</zd-accordion-item>
```

## Key files, evidence, and decisions

| File or source                                                                  | Why it matters                                                                               | Decision or plan impact                                                     |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `projects/components/accordion/src/accordion.ts`                                | Current parts, exit timing and the assistive-technology click workaround                     | Rewrite in place; keep the timing logic and the workaround                  |
| `node_modules/daisyui/components/collapse.css` (5.8.3)                          | Animates the item's rows, pads the row that grows, and sets the radius in `@layer utilities` | Keep its classes and row animation; joined corners must be unlayered to win |
| `@angular/aria` 22.3.5 `accordion.mjs`                                          | Triggers register through DI; the group has no event listeners                               | Allows inline nesting; panel events no longer need stopping                 |
| `projects/components/src/id/id-generator.ts`                                    | Aria's own IDs have a random part                                                            | Generate IDs with `ZdIdGenerator`, so server and client match               |
| `docs/foundations/named-parts-and-slots.md`                                     | Headings must stay native                                                                    | Render `h2` to `h6` with `@switch` around one button template               |
| `tools/check-native-attribute-inputs.mjs`, `tools/check-shared-host-inputs.mjs` | List the parts being removed                                                                 | Delete those entries                                                        |
| `README.md`                                                                     | Says the package is not on npm                                                               | No deprecated aliases                                                       |

- **Open gates:** none. The user accepted ADR 0031 on 2026-12-29, and the added `[zdAccordionActions]` attribute.

## Research

**Cause of the flicker.** Heights were sampled on each frame of the docs page in Chromium on 2026-12-29:

- A closed panel is `display: none`, so its 16px bottom padding cannot transition. The panel jumps from
  0 to 16px on the first frame, then stalls for about 60ms until the animated row grows past 16px.
- With one item open at a time, the jump happens while the other item shrinks. The group goes
  236 → 252 → 232 → 236px, which moves everything below it.
- Halfway through, the row is only a quarter open while the item is half open, so the content's edge
  lags behind the border.

**Fix.** Move the padding to a body inside the region, and clip at the item instead of the panel.

**Spike.** A production server-rendered build in a temporary copy, with Angular 22.3.4 and Aria 22.3.5.
Chromium, Firefox and WebKit gave the same heights:

| Group height       | Start | 25%   | 50%   | 99% |
| ------------------ | ----- | ----- | ----- | --- |
| Opening from 159px | 159   | 172.9 | 186.3 | 193 |
| Switching at 193px | 193   | 193   | 193   | 193 |

| Question                                                                       | Result                                                                                                                  |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Do Aria's trigger and panel work inside the item's template?                   | Yes, including state, single mode, arrow keys and labels, with no warnings                                              |
| Do native headings work from `headingLevel`?                                   | Yes, including in the server HTML and when the level changes (reviewer)                                                 |
| Do string and projected headings, lazy content and removal after closing work? | Yes                                                                                                                     |
| Do inline nested groups stay separate?                                         | Yes, for clicks, arrow keys and lazy content                                                                            |
| Do IDs match after hydration, and is open content in the server HTML?          | Yes, with no console messages                                                                                           |
| Do utilities override the border, weight and padding defaults?                 | Yes with `@layer components`; no without it (reviewer). Also yes with the full Tailwind build (implementation reviewer) |

maryUI ideas used: one element per section, a heading as a string or a slot, a default border with
joined items, and classes for the heading and content. Not used: `separator`, the progress indicator
and the group model.

## Tasks

All tasks land together, because T2 removes exports that the docs app imports. Another session is
working on Data Table in the main checkout, so this work uses a separate worktree.

#### T1 — Prove the flicker with a failing test

- **Change:**
  - Add a group with two sections of equal height to today's fixture.
  - Add a test that finds the group by label and its buttons by role. It reads the running
    `grid-template-rows` animations with `getAnimations({ subtree: true })`, then pauses them at set times.
  - At the start of opening, the group must have its closed height. At the start and middle of a switch,
    its height must not change. Allow 1px.
- **Starts at:** `projects/docs/src/app/testing/accordion-test-fixture.component.ts`; `e2e/accordion.spec.ts`
- **Status:** Verified. On the old parts the test failed with the group 16px too tall. Unchanged, it passes on the new ones in three engines.
- **Tests:** `e2e/accordion.spec.ts` (browser) protects against the height jump.
- **Verify:**
  - Run the new test in Chromium; expect it to fail with the group about 16px too tall. A missing
    element or animation does not count.

#### T2 — Replace the accordion parts

- **Change:**
  - Turn `ZdAccordion` into `zd-accordion` with the new group inputs, still hosting `AccordionGroup`.
  - Rewrite `ZdAccordionItem` to render the structure above. Its `expanded` model binds to the Aria trigger.
  - Make `h3` the `@default` heading branch, so an unexpected level still renders the button.
  - Query `ZdAccordionContent` with `descendants: false`, so an outer item ignores a nested item's
    template. Replace its `AccordionContent` provider with an empty `ngAccordionContent` template in the panel.
  - Keep today's behavior for reopening mid-close, destruction, reduced motion and preserved content.
  - Move the assistive-technology click workaround to the internal button.
  - Override the `content-visibility: hidden` that daisyUI puts on `collapse-content`. daisyUI only undoes it
    on a direct child of the open item, and the body is one level deeper.
  - Put the border, heading weight and body padding in `@layer components`. Keep corners, clipping,
    visibility and button layout unlayered. Keep the 2.75rem target size, focus outline, forced-color
    rules and the open arrow under reduced motion.
  - Delete the panel's `stopPropagation` listeners, the removed parts and their entries in the two tool lists.
  - Move the fixture and the docs page to the new API, so the docs app compiles.
- **Starts at:** `projects/components/accordion/src/accordion.ts`, `public-api.ts`;
  `projects/components/type-tests/accordion.type-test.ts`; `tools/accordion-package-contract.test.mjs`;
  `projects/docs/src/app/pages/accordion.component.ts`
- **Depends on:** T1
- **Status:** Verified. 402 unit tests pass with 100% coverage. Types, lint, package budget and API checks pass; only the Accordion API report changed, with no Aria type in a public member.
- **Tests:** `accordion.spec.ts` (unit) keeps its state, exit, preservation, prefix and activation cases
  against the new markup. It adds: string and projected headings, heading level, `focus()`, each
  indicator, inline nesting (clicks, arrow keys, lazy content), panel events reaching ancestors, and no
  Aria warnings.
- **Verify:**
  - Run the T1 test unchanged in Chromium, Firefox and WebKit; expect a pass.
  - Run `npm run test:lib:coverage`; expect a pass with 100% for `accordion.ts`.
  - Run `npm run test:lib:types` and `npm run lint:lib`; expect no errors.
  - Run `npm run build:lib`, then `npm run update:api`; expect only the Accordion report to change, with
    no Angular Aria type in a public member.

#### T3 — Cover the look and behavior in browsers

- **Change:**
  - Show both variants and all three indicators in the fixture, with a middle item open in a joined
    group. Nest a group inline, and link to `#billing` on an item.
  - Assert that a border utility on the item and one utility in each `classes` key take effect, and that
    the defaults apply without them. Remove the fixture's own item border first, because it hides the
    default. Run this on the docs page too: its tests use the production build, where inlined CSS could
    change the layer order. Register the utilities with `@source inline`, because the docs app does not scan for classes.
  - Use role locators instead of trigger IDs. Update the SSR test and both visual baselines.
- **Starts at:** `e2e/accordion.spec.ts`; `e2e/docs-pages.spec.ts:982`; `e2e/ssr-hydration.spec.ts:434`;
  `e2e/visual-regression.spec.ts:176`; `projects/docs/src/app/testing/accordion-fixture.css`
- **Depends on:** T2
- **Status:** Verified. 36 of 36 Accordion browser tests pass in three engines, and 29 of 29 SSR tests.
- **Tests:** `e2e/accordion.spec.ts` (browser) protects inert closing, reversal, keyboard, nesting, deep
  links, overrides, RTL, forced colors and axe. The visual baselines protect borders and corners.
- **Verify:**
  - Run `npx playwright test e2e/accordion.spec.ts --project=chromium --project=firefox --project=webkit`; expect a pass.
  - Run `npm run test:ssr` and `npm run test:visual`; expect a pass, with only the two Accordion baselines updated and inspected.

#### T4 — Update the docs and records

- **Change:**
  - Update the docs page's snippets and API table. Add `variant` to the playground, and drop the page's own item borders.
  - Rewrite `docs/components/accordion.md` with a before and after example for the removed parts. Update the accessibility review and visual matrix.
  - Correct the old behavior described in `docs/foundations/angular-aria-adoption.md:396` and `DAISYUI_ANGULAR_BUILD_PLAN.md:352`.
  - Change the catalogue selector to `zd-accordion`, and regenerate the search index.
  - Set ADR 0031 to Accepted, add it to the architecture index, and link it from ADR 0018.
  - Add a changeset.
- **Starts at:** `projects/docs/src/app/content/accordion.content.ts`, `content/component-reference.ts`
- **Depends on:** T2
- **Status:** Verified. 73 of 73 docs browser tests and 54 docs unit tests pass, and the link, size, design-system and search-index checks.
- **Tests:** `e2e/docs-pages.spec.ts` (browser) protects controlled state and group commands on the page.
- **Verify:**
  - Run `npm run docs:search-index`, `npm run lint:docs` and `npm run test:docs`; expect a pass.
  - Run `npm run test:docs:ssr`; expect a pass.

## Final acceptance

- **Checks:** Once, after T4: `npm run release:dry-run`, `npm run test:tooling`, `npm run test:browser`,
  `npm run typecheck:browser`, `npm run lint:browser` and `npm run format:check`.
- **End state:** A section is one element, opening does not jump in any of the three engines, and no
  removed name remains outside historical records and the migration example.
- **Deferrals:** Screen-reader review stays a release gate.

## Validation and deviations

Final run on 2026-12-29: `release:dry-run`, `test:tooling`, all lint and type checks, and 222 of 222 Chromium
tests pass. All 110 visual tests pass after three baselines were updated and inspected: the two for
Accordion, and the docs component index, which prints the new selector.

- `format:check` fails on every file in this Windows checkout because of CRLF line endings. It passes with
  `--end-of-line auto`.
- `[zdAccordionActions]` was added at the user's request, after the plan review.
- The docs site sets its own unlayered `h3` weight, which wins over utilities. Its page therefore shows a
  background override; the fixture tests the weight override.
- The example utilities are in `pages/styles/accordion-utilities.css`, because adding them to the global
  stylesheet passed the size warning.
- Three tests were changed because they were sensitive to timing: the height test waits for styles, the
  native-alternatives test uses reduced motion, and the deep-link position check moved to the
  server-rendered suite.
- `Alert, Loading and Skeleton report their state` in `e2e/docs-pages.spec.ts` failed once and passed in 20
  repeats. It finds "Profile" by partial name on the Skeleton page. It is unrelated and unchanged.
- Under heavy load Firefox once left a closing panel visible for 5 seconds. It did not happen again in 16
  repeats on either the new or the old parts, so the cause is unknown.
- Two builds crashed with a Node segmentation fault and passed when run again.

## Handoff

- **Next action:** The user decides on commit and merge.
- **Worktree:** `~/worktrees/zordon-ui/accordion-item-component`, branch `feat/accordion-item-component`. Nothing is committed.
- **Reviews:** [Findings and decisions](accordion-review.md). Both plan reviewers and both implementation reviewers are clear.
