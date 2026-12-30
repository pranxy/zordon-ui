# Data Table plan and ADR review

Date: 2026-12-28. Targets: [plan](data-table.md) and
[ADR 0030](../../docs/architecture/0030-data-table-typed-renderer.md).

Two independent reviewers worked read-only. One covered design, typing and accessibility (A); the other
covered simplicity, validation and repository fit (B). Both returned **Changes needed** in round 1.

## Round 1

| ID  | Severity | Finding                                                                            | Decision                                                                                                             |
| --- | -------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| B1  | Blocker  | Browser checks in T2 and T4 used a page only created in T5                         | Accept: fixture moved to T2                                                                                          |
| BM1 | Major    | `test:api` cannot create the first API report                                      | Accept: shared API gate                                                                                              |
| BM2 | Major    | Bundle and search-index checks would read old builds                               | Accept: rebuild in every API task and in T5                                                                          |
| BM3 | Major    | Docs search silently drops the new component's inputs                              | Accept: T5 maps them and tests it                                                                                    |
| BM4 | Major    | CI gates missing, including 100% coverage per file                                 | Accept: gates and final acceptance mirror CI                                                                         |
| BM5 | Major    | Template typing had no lasting test                                                | Accept: type tests call the context guards                                                                           |
| BM6 | Major    | The striping check could pass on an unstyled table                                 | Accept: fixture compiles classes; stripes asserted first                                                             |
| A1  | Major    | No visible sort direction; header template undefined                               | Accept: indicator and header context in T3                                                                           |
| A2  | Major    | Expansion template row was `any`; foreign columns were accepted                    | Accept: expansion binds `columns`; foreign column throws                                                             |
| A3  | Major    | A consumer-owned cell lost the column's classes and row-header role                | Accept: `cellClass` in context; documented and tested                                                                |
| A4  | Major    | "Override any part" was broader than the API                                       | Accept: one typed `classes` input; promise narrowed; custom-column route documented                                  |
| A5  | Minor    | Pinning CSS blocks a consumer `sticky` class; checkbox paints over the pinned cell | Accept the stacking fix and check. Reject a new `pinned` option: `sticky!` covers a rare case                        |
| A6  | Minor    | `rowClick` fired from dialogs, `summary` and roles                                 | Accept                                                                                                               |
| A7  | Minor    | Control names and row-header count undefined                                       | Accept                                                                                                               |
| A8  | Minor    | T6 omitted the injector and template limits                                        | Accept                                                                                                               |
| A9  | Minor    | A column returning `any` got a false type                                          | Accept                                                                                                               |
| Bm1 | Minor    | Move T6 out of the plan                                                            | Reject: the grid phase was in the order the user approved. Its checks were extended and the ADR makes it conditional |
| Bm2 | Minor    | ADR 0030 misstated ADR 0029's reasons                                              | Accept                                                                                                               |
| Bm3 | Minor    | SSR test could miss hydration errors                                               | Accept: console errors fail the test                                                                                 |
| Bm4 | Minor    | Build-plan row DSP-17 would go stale                                               | Accept                                                                                                               |
| Bm5 | Minor    | Visual check wording ambiguous                                                     | Accept                                                                                                               |
| Bm6 | Minor    | The API example was never compiled                                                 | Accept: it is the fixture                                                                                            |

## Round 2

Both reviewers confirmed the round 1 fixes, accepted the two rejections (the `pinned` option and moving
T6 out), and returned **Changes needed** for the items below. Each said that no further round was needed
once its findings were applied. They have not re-read the final text.

| ID       | Severity | Finding                                                                                             | Decision                                          |
| -------- | -------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| BR1      | Major    | Guard tests cannot see that a binding lost its row type                                             | Accept: templates use a helper that rejects `any` |
| AR1      | Minor    | Pinned rows and columns together need a second stacking rule, which must reach consumer-owned cells | Accept                                            |
| AR2      | Minor    | The `rowClick` filter could match a dialog around the table                                         | Accept: stop at the row; tested                   |
| AR3      | Minor    | Any header template removed the sort indicator                                                      | Accept: always shown; `classes.sortIndicator`     |
| AR4      | Minor    | An expansion template from another column set was accepted                                          | Accept: throws                                    |
| AR5, BR4 | Minor    | Hiding the header visually could hide focusable controls                                            | Accept: advice limited                            |
| BR2      | Minor    | The API review step missed a new, untracked report                                                  | Accept                                            |
| BR3      | Minor    | `classes` keys added in T3 and T4 had no named test                                                 | Accept                                            |
| BR5      | Minor    | Pinning CSS must not depend on daisyUI's class prefix                                               | Accept                                            |

## T1 implementation

Two independent reviewers read the uncommitted T1 change on `feat/data-table`. Packaging, registration, ADR
lifecycle and CI readiness: **Clear**. Types and public API: **Changes needed** in both rounds; the
reviewer said that the round 2 fixes needed no further round, and has not re-read them.

| ID     | Severity | Finding                                                     | Decision                                                                                    |
| ------ | -------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| T1-RB1 | Minor    | ADR index did not show 0029 as partly superseded            | Accept                                                                                      |
| T1-RB2 | Minor    | Plan still listed ADR acceptance as open                    | Accept                                                                                      |
| T1-A1  | Major    | Annotating with the options type hid the real value type    | Accept: no default for `Value`; runtime keys give `unknown`; comments recommend `satisfies` |
| T1-A2  | Minor    | A property on only some union members was typed `undefined` | Accept                                                                                      |
| T1-A3  | Minor    | Numeric property names were typed `undefined`               | Accept                                                                                      |
| T1-A4  | Minor    | Type tests missed `cellClass` and nullable regressions      | Accept                                                                                      |
| T1-B1  | Minor    | The union-row test passed without its fix                   | Accept: exact type assertion                                                                |
| T1-B2  | Minor    | A conditionally added column was typed as always present    | Accept: it stays optional                                                                   |

T2 must allow for optional columns: `columns` can contain a key whose value is `undefined`.

## T2 implementation

Two independent reviewers read the uncommitted T2 change on `feat/data-table`. Both returned **Changes
needed**. The undefined `displayed` key deviation was reviewed and accepted.

| ID    | Severity | Finding                                                                   | Decision                                                   |
| ----- | -------- | ------------------------------------------------------------------------- | ---------------------------------------------------------- |
| T2-A1 | Major    | `rowClick` fired for a button that replaced its own content, with zone.js | Accept: ignore a target that left the row; tested          |
| T2-A2 | Minor    | `role="alertdialog"` was not treated as interactive                       | Accept                                                     |
| T2-B1 | Major    | With `pinCols`, footer `<th>` cells still piled up at one edge            | Accept: only `<th scope="row">` stays pinned; browser test |
| T2-B2 | Minor    | Tests passed when `rowKey` was ignored                                    | Accept: new row objects, element identity                  |
| T2-B3 | Minor    | Parts of the click filter and the header corner's `z-index` were untested | Accept                                                     |

For T5: dragging to select text in a row emits `rowClick`, so document a `getSelection()` check. Every data
row has a click listener, so check with a screen reader whether read-only rows are announced as clickable.

The second reviewer re-read the applied fixes: **Clear**. The first said that no further round was needed.

## T3 implementation

Two independent reviewers read the uncommitted T3 change. Both returned **Changes needed** with minor
findings only, and said that no further round was needed once these were applied.

| ID    | Severity | Finding                                                   | Decision                                                                              |
| ----- | -------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| T3-A1 | Minor    | A sort key such as `constructor` crashed `zdSortRows`     | Accept: only own keys count, in `displayed` too; tested                               |
| T3-A2 | Minor    | Object values are not sorted, although the header says so | Accept: documented; server-sorted columns can hold objects                            |
| T3-B1 | Minor    | A full-width or wrapped sort button centred its text      | Accept: it follows the header cell; browser test                                      |
| T3-B2 | Minor    | Spacing utilities on the indicator lost to component CSS  | Accept: a space replaces the margin rule, so no cascade layer is needed; browser test |
| T3-B3 | Minor    | No test for the indicator beside a header template        | Accept                                                                                |
| T3-B4 | Minor    | Swapped arrows passed every test                          | Accept                                                                                |
| T3-B5 | Minor    | The fixed default locale was not tested                   | Accept                                                                                |

## T4 implementation

Two independent reviewers read the uncommitted T4 change. Both returned **Changes needed**.

| ID           | Severity | Finding                                                                                                                                             | Decision                                                        |
| ------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| T4-A1        | Major    | A table inside a cell lost its expansion template to the outer table, which then threw                                                              | Accept: direct content only, for the empty template too; tested |
| T4-A2        | Minor    | Removing the table in `selectedChange` reported NG0911                                                                                              | Accept: schedule the checkbox check before the change; tested   |
| T4-A3        | Minor    | Ignoring `selectedChange` does not refuse the change                                                                                                | Accept: documented, as it is how `model()` works                |
| T4-A4, T4-B4 | Minor    | `w-*` in `classes.controlCell` has no effect                                                                                                        | Accept: documented; `w-16!` works                               |
| T4-B1        | Minor    | Tests passed when opening a row closed the others                                                                                                   | Accept                                                          |
| T4-B2        | Minor    | The toggle's `type="button"` was untested                                                                                                           | Accept                                                          |
| T4-B3        | Minor    | Four more behaviours were untested: no expansion template, the + and − signs, names from a hidden row header, and expansion despite `rowExpandable` | Accept                                                          |

The entry point is at about 36 of 40 KiB raw. T5 adds no library code; T6 now starts by settling the size.

The first reviewer re-read the applied fixes and found the code correct. Their one remaining finding was that
`min-w-*` does not widen control cells in Chromium with a fixed table layout; the advice is now `w-16!`. Both
reviewers said that no further round was needed.

## T5 implementation

Two independent reviewers read the uncommitted T5 change. Both returned **Changes needed** and said that no
further round was needed once these were applied.

| ID    | Severity | Finding                                                                                 | Decision                                                       |
| ----- | -------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| T5-A1 | Major    | The advice to pin another header with `sticky!` detached the header and pinned no cells | Accept: removed. This also corrects decision A5 of round 1     |
| T5-A2 | Minor    | The documented types of `displayed` and `sort` did not compile                          | Accept                                                         |
| T5-A3 | Minor    | `labels` could not be used from the documentation                                       | Accept                                                         |
| T5-A4 | Minor    | Copied examples lacked the scroll wrapper and the Pagination and Link classes           | Accept                                                         |
| T5-A5 | Minor    | The playground shows the styling-only directive before any Data Table example           | Accept: it now says so and points to the example               |
| T5-A6 | Minor    | The API review record had no outcome                                                    | Accept: recorded, and approved by the maintainer on 2026-12-29 |
| T5-B1 | Minor    | The SSR test retried lost sort clicks                                                   | Accept: one click                                              |
| T5-B2 | Minor    | The extra changed images were not recorded                                              | Accept                                                         |

## Screen-reader fixes after T5

A real NVDA run on 2026-12-29 found that the click listener on each row made NVDA say "clickable" on every
row, also without `rowClick`. This replaces the T2 design, where every data row had a listener. The table now
listens on its body, and only when `rowClick` is used. One reviewer checked the expand header, the snapshot
test and the checklist; another checked the listener and returned **Clear**.

| ID        | Severity | Finding                                                                       | Decision                                                         |
| --------- | -------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| SR-R1     | Major    | The checklist left an NVDA beginner stuck on the table caption                | Accept; NVDA confirmed "Not in a table cell"                     |
| SR-R2, R3 | Minor    | Missing keys to start and stop, and `Tab` on macOS                            | Accept                                                           |
| SR-R4, R5 | Minor    | The snapshot test missed false states and visible "hidden" text               | Accept                                                           |
| SR-C1     | Minor    | Subscribing to `rowClick` in code after the first render draws the rows again | Accept: documented                                               |
| SR-C2     | Minor    | After an in-place change of `rows`, a click reports the row now at that index | Reject: `rows` is read-only, and the view is already out of date |
| SR-C3     | Minor    | An error in a code subscriber is rethrown instead of reaching `ErrorHandler`  | Reject: standard for `outputFromObservable`                      |

## One table name (T7 plan and ADR amendment)

The maintainer found two table components confusing and asked for one. Two independent reviewers checked the
plan and the amendment on 2026-12-29, one for design and naming (A), one for completeness and validation (B).
Both applied the new names or selector to a copy of the real code and found the design sound. Both returned
**Changes needed** and said that no further round was needed once these were applied.

| ID    | Severity | Finding                                                                                                    | Decision                                                                                 |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| T7-A1 | Major    | "Always show both imports" would cause unused-import warnings, and the unstyled case was described wrongly | Accept                                                                                   |
| T7-A2 | Major    | `zdTableHeader` beside `zdTableCellContent` invites `[zdTableCell]`, which the build accepts               | Accept: `zdTableHeaderContent`; documented                                               |
| T7-A3 | Minor    | A template reference changes meaning, and a leftover `<thead>` disappears                                  | Accept: documented                                                                       |
| T7-A4 | Minor    | Separate entry points break the named-parts rule                                                           | Accept: recorded as an exception                                                         |
| T7-A5 | Minor    | `zdSortRows` does not start with `zdTable`                                                                 | Accept                                                                                   |
| T7-A6 | Option   | Export one array with every import                                                                         | Accept, for the maintainer to approve: it removes two mistakes the build does not report |
| T7-B1 | Major    | The packaged-app check could pass without its tables working, and T7 did not run it                        | Accept                                                                                   |
| T7-B2 | Major    | The size figures came from library code before Angular's build                                             | Accept: replaced by a production build                                                   |
| T7-B3 | Minor    | The search for old names skipped new files                                                                 | Accept                                                                                   |
| T7-B4 | Minor    | Old names and an old size in the plan                                                                      | Accept                                                                                   |
| T7-B5 | Minor    | The pull request text was not covered                                                                      | Accept                                                                                   |

Both reviewers re-read the applied text and returned **Clear**. Reviewer B added one minor point, accepted: a test checks the exact contents of `zdTableImports`.

## T7 implementation

Two independent reviewers read the uncommitted change on 2026-12-29. Library, tests and tooling: **Clear**, after
replaying the rename on the old files and finding no other change in behavior or assertions. Documentation:
**Clear**, with one point below.

| ID    | Severity | Finding                                                                          | Decision                                 |
| ----- | -------- | -------------------------------------------------------------------------------- | ---------------------------------------- |
| T7-D1 | Minor    | The steps from written rows to columns were far from the example that needs them | Accept: now at the start of that example |

## Removing `zdTableImports`

On 2026-12-30 the maintainer reversed T7-A6: the array was removed, together with the test of its contents. One
independent reviewer read the change, compiled the displayed examples and found the code **Clear**, with these points
on the records and documentation.

| ID    | Severity | Finding                                                                                     | Decision                                              |
| ----- | -------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| T7-E1 | Minor    | The text of PR #6 still showed the array                                                    | Accept: updated with the push                         |
| T7-E2 | Minor    | The plan's evidence was older than this change                                              | Accept                                                |
| T7-E3 | Option   | `strictNgTemplateTypes` makes the build report most missing template directives             | Accept: documented, as available from Angular 22.3 on |
| T7-E4 | Minor    | The new warning on the Table page said the option needs a bound column, and did not name it | Accept                                                |
