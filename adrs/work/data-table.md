# Data Table implementation plan

> **Status:** T1–T5 and T7 done; T6 is the optional second phase
> **ADRs:** [0030](../../docs/architecture/0030-data-table-typed-renderer.md); builds on [0029](../../docs/architecture/0029-table-aria-and-cdk-composition.md), [0002](../../docs/architecture/0002-component-api-and-composition.md), [0007](../../docs/architecture/0007-accessibility-ssr-and-localization.md), [0008](../../docs/architecture/0008-angular-aria.md), [0024](../../docs/architecture/0024-pagination-state-and-native-navigation.md)
> **Updated:** 2026-12-29

## Outcome and boundaries

- **Problem and target:** `ZdTable` only adds classes, so every data-driven table is hand-built. Let
  `zdTable` draw rows too, once it gets `[columns]`: typed columns, templates for all consumer content, and class hooks for the
  parts the library draws.
- **In scope:** Columns, visibility and order; header, cell, expansion and empty templates; class
  functions and hooks; sort state; selection; expansion; row click; docs; and, as a second phase, a
  grid variant.
- **Out of scope:** Fetching, filtering or paging rows; virtual scrolling; resizing or dragging
  columns; inline editing; shift-click ranges; a row-link input (use a link in a cell template);
  changes to `[zdTable]` or the `zdTableGrid` directives.
- **Approach:** T1–T5 ship a complete semantic table. T6 adds the grid variant afterwards, if its
  browser proof succeeds. T7 gives both uses of the table one name, before the first release.

## Public API

This section uses the T7 names. T1–T5 below keep the names they were built with.

```ts
readonly columns = zdTableColumns<User>()({
  name: { header: 'Name', rowHeader: true, sortable: true },
  city: {
    header: 'City',
    value: user => user.city.name,
    class: 'hidden lg:table-cell',
    cellClass: user => (user.admin ? 'bg-warning/20' : null),
  },
  actions: { header: 'Actions' },
});
readonly sort = signal<ZdTableSort<'name' | 'city' | 'actions'> | null>(null);
readonly visible = computed(() => zdSortRows(this.users(), this.columns, this.sort()));
readonly byId = (user: User) => user.id;
```

```html
<table
  zdTable
  zebra
  [rows]="visible()"
  [columns]="columns"
  [rowKey]="byId"
  selectable
  [(selected)]="selected"
  expandable
  [(expanded)]="expanded"
  [(sort)]="sort"
  [classes]="{ checkbox: 'checkbox-primary checkbox-sm' }"
>
  <caption>
    Users
  </caption>
  <ng-template [zdTableCellContent]="columns.city" let-user let-city="value"
    >{{ city }}</ng-template
  >
  <ng-template [zdTableExpansion]="columns" let-user>{{ user.bio }}</ng-template>
  <ng-template zdTableEmpty>No users yet</ng-template>
  <tfoot>
    <tr>
      <td colspan="5">Total</td>
    </tr>
  </tfoot>
</table>
```

`<table zdTable>` without `[columns]` only styles the rows inside it, as today. For that, import `ZdTable`
from `@pranxy/zordon-ui/table`. For a table that draws rows, import `zdTableImports` from
`@pranxy/zordon-ui/table-data`; it also covers written tables in the same component.

| Surface                           | Contract                                                                                                                                                                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Column options                    | `header` (required); `value` (defaults to the row property with the column's key); `rowHeader` (at most one column); `sortable`, `sortValue`; `class` (header and cells), `headerClass`, `cellClass` (string or row function) |
| Required inputs                   | `rows`, `columns`, `rowKey` (returns a string or number)                                                                                                                                                                      |
| Optional inputs                   | `displayed` (keys, sets visibility and order), `rowClass`, `selectable`, `rowSelectable`, `expandable`, `rowExpandable`, `labels`, `classes`; `size`, `zebra`, `pinRows`, `pinCols` from `ZdTable`                            |
| `classes` keys                    | `header` (the `<thead>`), `sortButton`, `sortIndicator`, `controlCell`, `checkbox`, `toggle`, `expansionRow`, `expansionCell`, `emptyCell`; each is a string added to the library's own classes                               |
| Models                            | `sort` (`{ column, direction: 'asc' \| 'desc' } \| null`), `selected` and `expanded` (arrays of row keys)                                                                                                                     |
| Output                            | `rowClick` (`{ row, event }`)                                                                                                                                                                                                 |
| `[zdTableHeaderContent]="column"` | Header content. Context: `$implicit` (column) and `direction` (`'asc'`, `'desc'` or `null`). On a sortable column it renders inside the sort button, beside the library's indicator, and must not contain controls            |
| `[zdTableCellContent]="column"`   | Cell content. Context: `$implicit` (row), `value`, `index`, `column`                                                                                                                                                          |
| `[zdTableCellElement]="column"`   | Owns the cell element. Same context plus `cellClass`, the resolved `class` and `cellClass`, which the consumer must bind. A `rowHeader` column needs `<th scope="row">`                                                       |
| `[zdTableExpansion]="columns"`    | Expansion content. Context: `$implicit` (row), `index`. The binding types the row, and must be the table's own columns                                                                                                        |
| `zdTableEmpty`                    | Empty-state content                                                                                                                                                                                                           |
| Projection                        | `caption`, `colgroup`, `tfoot`                                                                                                                                                                                                |

`selectable` and `expandable` only add the built-in control columns. `selected` and `expanded` work
without them, so a consumer who needs different controls writes an ordinary column that updates the
models. They then provide their own select-all and control names. To hide the header visually, pass `classes.header: 'sr-only'`, but only when no column is sortable and `selectable` is off. Otherwise keyboard users would focus invisible controls.

## Key files, evidence, and decisions

| File or source                                                                                                             | Why it matters                                                                  | Decision or plan impact                                   |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `projects/components/table/src/table.ts`                                                                                   | Owns the daisyUI classes                                                        | Compose as a host directive; do not copy class logic      |
| `projects/components/table/src/table-grid.ts`                                                                              | `ZdTableCell` is already the Aria cell                                          | Keep `zdTableCell` for the grid (T7)                      |
| `projects/components/pagination/src/pagination.ts`                                                                         | Owner-held state and a typed `labels` input                                     | Follow the same state and label patterns                  |
| `node_modules/daisyui/components/table.css` (5.8.3)                                                                        | Zebra uses `tr:nth-child(2n)`; pinning makes every `th` sticky at the same edge | Countermeasures in T2 and T4                              |
| `@angular/aria` 22.3.5 `grid.mjs`                                                                                          | Cells register through DI, but `GridCell` finds its widget by `contentChild`    | Grid controls need `zdDataTableCellElement` (T6)          |
| `tools/check-api-report.mjs`, `tools/api-extractor-contract.test.mjs`, `tsconfig.json`, `projects/components/package.json` | Every entry point is registered in each                                         | T1 updates all four                                       |
| `angular.json`, `.github/workflows/ci.yml`                                                                                 | CI requires 100% coverage per file and more checks than the test commands alone | The gates below mirror CI                                 |
| `projects/docs/src/app/content/search.ts`                                                                                  | Drops API entries whose ID is not in the catalogue                              | T5 maps `data-table` to the Table page                    |
| `projects/docs/src/app/content/component-catalogue.spec.ts`                                                                | Asserts 68 daisyUI components                                                   | Document Data Table on the Table page; the count stays 68 |
| `projects/docs/src/styles.css`                                                                                             | Test fixtures must compile their own daisyUI classes                            | T2's fixture does, or layout checks prove nothing         |

- **Open gates:** none. The maintainer approved the T7 names on 2026-12-29. The user accepted ADR 0030, including that the owner sorts and pages, on 2026-12-28, and asked for one table name on 2026-12-29.

## Research

Temporary specs, run on 2026-12-28 with Angular 22.3.4 in jsdom and then removed from the repository.
The reviewer's checks used `ngc` with strict templates and Chromium.

| Question                                                               | Result                                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Do column references type templates?                                   | Yes. A wrong row property, value method and sort key each failed the build                              |
| Is a template without a typed binding checked?                         | No, the row becomes `any` (reviewer). The expansion template therefore binds `columns`                  |
| Are row key types inferred?                                            | Yes. `[(selected)]` bound to a `readonly number[]` signal compiled                                      |
| Do templates inside `@if`, reordered columns, caption and footer work? | Yes                                                                                                     |
| Does it render on the server and hydrate?                              | Yes for cells, caption, column group and footer. Controls and expansion rows are not covered yet (T5)   |
| Does the hidden-row zebra fix work?                                    | Yes, in Chromium (reviewer)                                                                             |
| Does Aria navigation work across rendered rows?                        | Yes for cells; for widgets only when the template owns the cell element and receives the row's injector |
| Do CDK templates host Aria cells now?                                  | No. `GRID_ROW` is still not found                                                                       |

Checks for T7, run on 2026-12-29 outside the repository with `ngc`, strict templates and server rendering, on
Angular 22.0.0 (the minimum) and 22.3.4, with small stand-ins for the two classes. Results were the same on both.

| Question                                                     | Result                                                                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Can both classes match one table?                            | Yes. Two tables created two `ZdTable` instances, and each had the same classes                                         |
| Does a table without `columns` keep its own rows?            | Yes                                                                                                                    |
| What if `ZdTableData` is not imported?                       | The build fails: `columns` is not a known property                                                                     |
| What if `rows` or `columns` is missing?                      | The build fails                                                                                                        |
| What if only `ZdTableData` is imported, for a written table? | It is unstyled. Angular warns about the unused import, but not when the component also draws a table                   |
| Does `:not([zdTableGrid])` keep the grid separate?           | Yes. A plain grid compiles, and adding `[columns]` to it fails the build                                               |
| Can everything share one entry point?                        | Not without cost: first load 163.6 instead of 148.3 kB in a production build on 22.0.0 (reviewer), and about 50 kB raw |
| Does it hold for the real library code?                      | Yes, after applying the T7 names and selector to a copy (both reviewers), also for nested and conditional tables       |
| Does a packaged `zdTableImports` array work?                 | Yes, without warnings, also when the component only has a written table                                                |

Screen-reader review stays a release gate.

## Tasks

Every task that changes the API ends with the **API gate**: run `npm run build:lib`, then
`npm run update:api`; run `git add -N etc/api` so that a new report shows up, review `git diff etc/api` and expect only the intended `data-table` changes; then
run `npm run check:api` and expect it to pass.

The **unit gate** is `npm run test:lib -- --include='**/data-table/src/*.spec.ts'` while working, then
`npm run test:lib:coverage`; expect 100% for every file.

The **browser gate** is `npm run typecheck:browser`, `npm run lint:browser` and
`npx playwright test e2e/data-table.spec.ts --project=chromium`; expect all to pass.

#### T1 — Entry point and typed columns

- **Change:**
  - Mark ADR 0030 Accepted, update its README row, and link it from ADR 0029.
  - Create `@pranxy/zordon-ui/data-table` and register it in the four files listed above, plus its two
    API Extractor configs and `docs/architecture/entry-points.md`.
  - Add `zdDataTableColumns` and the column types. A column without `value` reads the row property
    with its key; a key that is not a row property has the value type `undefined`.
  - Keep `any` when a `value` function returns `any`, instead of treating it as a missing `value`.
  - Throw a `RangeError` for more than one `rowHeader`.
- **Starts at:** `projects/components/data-table/src/`, `projects/components/package.json`
- **Status:** Done
- **Tests:** `projects/components/type-tests/data-table.type-test.ts` (type) protects row, value and
  key inference, including `any`, with `@ts-expect-error` for a wrong `value` and an unknown key;
  `data-table/src/columns.spec.ts` (unit) protects default and custom values and the error.
- **Verify:**
  - Run `npm run test:lib:types`; expect no errors.
  - Run the unit gate and the API gate.
  - After the build, run `npm run test:tooling`; expect all tests to pass.

- **Evidence (2026-12-28):** The unit, type, tooling, API, bundle-size and lint checks pass. Two independent
  reviews are recorded in [the review file](data-table-review.md#t1-implementation).

#### T2 — Rendering, templates and classes

- **Change:**
  - Add the `ZdDataTable` component on `table[zdDataTable]`, with `ZdTable` as a host directive.
  - Render `<th scope="col">` headers, and `<th scope="row">` for the `rowHeader` column.
  - Add the header, cell, cell-element and empty templates, with a typed context guard on each one that
    has a context.
  - Throw a `RangeError` for two cell templates on one column, and for a template whose column object is not in `columns`. Skip a `displayed` key or template whose column is not defined, because columns can be conditional. Check this in a `computed` read by the table's own template, so columns rebuilt in a signal do not fail falsely.
  - Apply `class`, `headerClass`, `cellClass`, `rowClass` and `classes` in addition to library classes.
  - Show `labels.empty` when there are no rows and no empty template.
  - With `pinCols`, keep only the `rowHeader` column sticky, using component CSS on the other headers. In a projected footer, only `<th scope="row">` stays sticky. Give pinned cells `z-index: 1` and the `<thead>` `z-index: 2`. Use `ViewEncapsulation.None` with selectors limited to this table's own rows, so the rules also reach a consumer-owned `<th scope="row">`, and key them to a library-owned attribute, because the daisyUI class prefix can change.
  - Emit `rowClick` for data rows only. Skip it when the event was already prevented, when the target already left the row because a control re-rendered, or when an element between the target and the row is a link, button, form control, label, `summary`, `dialog`, editable element or has an interactive role. Never look above the row, or a table inside a dialog would not emit.
  - Add `testing/data-table-test-fixture.component.ts` at `/__zordon-tests__/data-table`, built from the parts of the _Public API_ example available so far, plus a consumer checkbox in a cell. It compiles the Table and Checkbox classes; T3 and T4 extend it.
- **Starts at:** `projects/components/data-table/src/data-table.ts`, `projects/docs/src/app/app.routes.ts`
- **Depends on:** T1
- **Status:** Done
- **Tests:** `data-table/src/data-table.spec.ts` (component) protects projection, template precedence,
  column order, classes, `cellClass` on a consumer-owned cell, empty state, every error, and `rowClick` filtering with a dialog in a cell and with the table inside a dialog. Its templates pass each header, row and value through a helper that rejects `any` (`typed = <T>(v: 0 extends 1 & T ? never : T) => String(v)`), because a guard test alone cannot see that a binding lost its type; `data-table.type-test.ts` (type) calls each context guard and asserts
  the row and value types, with `@ts-expect-error` cases that `any` would break;
  `e2e/data-table.spec.ts` (browser) protects pinning, because jsdom has no layout.
- **Verify:**
  - Run `npm run test:lib:types`, the unit gate, the API gate and the browser gate.
  - In the browser spec, after horizontal scrolling in LTR and RTL, expect the row header at the table's
    start edge, other headers aligned with their cells, and the row header on top where it overlaps a checkbox, including a consumer-owned row header. With `pinRows` as well, scroll vertically and expect the header corner to stay above body rows.
- **Risk/recovery:** The pinning rule is outside Tailwind's layers, so it beats a consumer's `sticky`
  class on another header. T5 documents this.
- **Evidence (2026-12-28):** The unit, type, docs, tooling, API, bundle-size and lint checks pass, and the browser spec passes in Chromium and Firefox. The SSR and visual suites have not run; they belong to T5. Two independent reviews are recorded in [the review file](data-table-review.md#t2-implementation).

#### T3 — Sorting

- **Change:**
  - Render a `<button>` inside each sortable header. Set `aria-sort` to `ascending` or `descending` on
    the header matching `sort().column`, even when that column is not `sortable`, so a consumer's own sort button works.
  - Always show a small `aria-hidden` direction indicator on the sorted column. A consumer who draws their own from the template's `direction` passes `classes.sortIndicator: 'hidden'`.
  - A new column starts at `asc`; clicking the sorted column flips the direction. Never reorder `rows`.
  - Add the pure `zdSortRows(rows, columns, sort, locale = 'en-US')`. It returns a new array, uses
    `sortValue` then `value`, is stable, and puts `null`, `undefined`, `NaN` and invalid dates last in both directions.
- **Depends on:** T2
- **Status:** Done
- **Tests:** `data-table/src/sort-rows.spec.ts` (unit) protects strings, numbers, dates, empty values,
  stability and an unchanged input; `data-table.spec.ts` (component) protects `aria-sort`, the template's `direction`, the `sortButton` and `sortIndicator` classes, and that the table leaves row order alone; `e2e/data-table.spec.ts` (browser)
  protects a visible indicator that differs between the two directions.
- **Verify:** Run the unit gate, the API gate and the browser gate.
- **Risk/recovery:** An environment-dependent default locale could sort differently on the server and
  client and break hydration. The fixed default avoids that; apps pass their own `LOCALE_ID`.
- **Evidence (2026-12-29):** The unit, type, docs, tooling, API, bundle-size and lint checks pass, and the browser spec passes in Chromium and Firefox. Two independent reviews are recorded in [the review file](data-table-review.md#t3-implementation).

#### T4 — Selection and expansion

- **Change:**
  - `selectable` adds a `ZdCheckbox` column. The header checkbox covers the selectable rows in `rows`,
    shows the mixed state, and keeps selected keys that belong to other pages.
  - `expandable` adds a toggle `<button>` with `aria-expanded`, under a header cell named through
    `labels`. An expanded row is followed by a full-width row holding the expansion template, which binds `columns` so that its row is typed. Throw a `RangeError` when its column objects are not the table's; a spread copy of the same set stays valid.
  - Put one `<tr hidden>` before each expansion row. Two extra rows keep daisyUI's even/odd striping
    correct, and give the expansion row its parent's stripe.
  - `rowSelectable` disables, and `rowExpandable` omits, the built-in control for a row.
  - Set `data-selected` and `data-expanded` on rows as styling hooks.
  - Name controls through `labels`, using the `rowHeader` value when it is a string or number, and the
    row number otherwise.
- **Depends on:** T2
- **Status:** Done
- **Tests:** `data-table.spec.ts` (component) protects select-all, mixed state, keys from other pages,
  per-row conditions, both naming paths, `colspan`, the foreign-columns error and every `classes` key added here, and passes the expansion row through the same `any`-rejecting helper; `e2e/data-table.spec.ts` (browser) protects keyboard use, striping and axe results.
- **Verify:**
  - Run `npm run test:lib:types`, the unit gate, the API gate and the browser gate.
  - In the browser spec, first assert that adjacent rows have different backgrounds. Then expand a row
    and expect rows below to keep theirs, the expansion row to match its parent, and no axe violations.
- **Evidence (2026-12-29):** The unit, type, docs, tooling, API, bundle-size and lint checks pass, and the browser spec passes in Chromium and Firefox. Two independent reviews are recorded in [the review file](data-table-review.md#t4-implementation).

#### T5 — Docs, SSR and release evidence

- **Change:**
  - Lead the Table page with Data Table: a basic example, then templates, class hooks, sorting with
    `zd-pagination`, selection, expansion, and a link in a cell template for row navigation.
  - Replace the page's CDK example and its outline entry in `site-catalog.ts`. Keep the keyboard grid
    example, and keep the CDK case in the existing test fixture, since it stays supported.
  - Document the Tailwind classes to register, including Checkbox's; that templates bind `columns().city` when columns live in a signal; what `classes` covers and the
    custom-column route; that `rowClick` needs a keyboard-reachable equivalent in the row; and that
    `zdTableGrid` must not be added to a `zdDataTable`.
  - Document pinning: only the `rowHeader` column stays pinned, a plain `z-*` utility on a pinned cell loses, and a footer `<th>` needs `scope="row"` to stay pinned.
  - Document that dragging to select text in a row emits `rowClick`, with a `getSelection()` check.
  - Document sorting: pass `LOCALE_ID` to `zdSortRows`, give columns with object values a `sortValue`, and align a sort button through `headerClass`.
  - Document selection: to refuse or limit a change, set a new array instead of ignoring the event. Widen control cells with an important utility such as `w-16!`, because the component CSS beats a plain `w-*`, and Chromium ignores `min-w-*` in a fixed table layout.
  - Map the `data-table` API entries to the Table page in `search.ts`, and make `zdDataTable` findable.
  - Add an SSR example route that starts sorted, with one row selected and one expanded.
  - Update `docs/components/table.md`, row DSP-17 of `DAISYUI_ANGULAR_BUILD_PLAN.md` and the search index;
    record the public API review; add a minor changeset.
- **Starts at:** `projects/docs/src/app/content/table.content.ts`, `projects/docs/src/app/pages/table.component.ts`, `projects/ssr-example/src/app/app.routes.ts`
- **Depends on:** T3, T4
- **Status:** Done
- **Tests:** `e2e/ssr-hydration.spec.ts` (SSR) protects sorted, selected and expanded rows without
  JavaScript, then working sort, checkbox and toggle controls, and fails on page or console errors;
  `projects/docs/src/app/content/search.spec.ts` (unit) protects a result for `ZdDataTable · rowKey`;
  `e2e/docs-pages.spec.ts` (browser) replaces the CDK page assertions with Data Table ones.
- **Verify:**
  - Run `npm run test:ssr` and `npm run test:docs`; expect all to pass.
  - Run `npm run test:bundle-size`; expect a fresh build within the existing limits.
  - Run `npm run docs:search-index`, then `npm run check:docs:search-index`; expect the check to pass.
  - Run `npm run test:docs:ssr`; expect the build, browser, accessibility, link, performance and
    design-system checks to pass.
  - Run `npm run test:visual:update` and inspect the images. Expect only `showcase-table--*` to change,
    then `npm run test:visual` to pass.
- **Evidence (2026-12-29):** Every check under _Final acceptance_ passes locally, with Prettier run as `--end-of-line auto` because of Windows line endings. Two independent reviews are recorded in [the review file](data-table-review.md#t5-implementation).

#### T6 — Grid variant (second phase)

- **Change:**
  - Settle the bundle size first. The entry point is at about 38.5 of 40 KiB raw, so a second template will likely exceed it. Share the template, use a separate entry point, or add an override as `docs/testing/bundle-size-budgets.md` requires.
  - First, prove in a browser that header, checkbox and expansion controls join Aria navigation. Stop
    and report if they do not.
  - Add `table[zdTable][zdTableGrid][columns]` with the same columns and models, built on `ZdTableGrid`, `ZdTableRow`
    and `ZdTableCell`. Pass each row's injector to its cell-element templates, or they cannot register.
  - Generate deterministic cell IDs from `ZdIdGenerator` and an encoded row key, and add `cellId` to the
    cell-element context.
  - Document that a cell with a control must use `zdTableCellElement`, and that controls inside header
    and expansion templates are not supported in the grid.
- **Starts at:** `projects/components/table-data/src/`, `projects/components/table/src/table-grid.ts`
- **Depends on:** T7
- **Status:** Pending
- **Tests:** `e2e/table-data.spec.ts` (browser) protects one Tab stop, arrow keys across cells and
  widgets, RTL, focus after reordering, and disabled cells; `e2e/ssr-hydration.spec.ts` (SSR)
  protects matching roles and IDs; `data-table.spec.ts` (component) protects unique IDs for keys with
  spaces and separators.
- **Verify:**
  - Run the unit gate, the API gate and the browser gate, then the browser spec again with
    `--project=firefox`. Expect no Aria types in consumer signatures.
  - Repeat every T5 check, with the grid documented on the Table page.
- **Risk/recovery:** Aria Grid is in developer preview. T1–T5 do not depend on it, so this task can be
  dropped without affecting them.

#### T7 — One table name

| Built as                                         | Becomes                                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| `<table zdDataTable [columns] [rows]>`           | `<table zdTable [columns] [rows]>`                                              |
| `ZdDataTable`                                    | `ZdTableData`                                                                   |
| `@pranxy/zordon-ui/data-table`                   | `@pranxy/zordon-ui/table-data`                                                  |
| `zdDataTableColumns()`                           | `zdTableColumns()`                                                              |
| `[zdDataTableCell]`, `ZdDataTableCell`           | `[zdTableCellContent]`, `ZdTableCellContent`                                    |
| `[zdDataTableHeader]`, `ZdDataTableHeader`       | `[zdTableHeaderContent]`, `ZdTableHeaderContent`                                |
| `zdDataTableCellElement`, `…Expansion`, `…Empty` | `zdTableCellElement`, `zdTableExpansion`, `zdTableEmpty`; classes alike         |
| Types `ZdDataTable*`                             | `ZdTable*`, for example `ZdTableSort`, `ZdTableLabels` and `ZdTableCellContext` |
| `zdSortRows()`, all inputs, models and outputs   | Unchanged                                                                       |
| (new)                                            | `zdTableImports`: `ZdTable`, `ZdTableData` and the five template directives     |

- **Change:**
  - Rename as in the table, with no aliases, because nothing was published. Move the folder, entry point,
    API Extractor files, API report, type test, browser spec and fixture along with it.
  - Use the selector `table[zdTable][columns]:not([zdTableGrid])`.
  - Export `zdTableImports` as a readonly tuple, and use it in the docs and fixtures.
  - Rename the library's own `zd-data-table-*` CSS classes to `zd-table-*`, and say "Table" in error messages.
  - Leave `ZdTable`, the grid directives and all behavior as they are.
  - Rewrite the Table page and `docs/components/table.md` around one table: rows you write, then rows it
    draws, then the keyboard grid. Import `ZdTable` for the first and `zdTableImports` for the second.
  - Document that switching to `[columns]` means removing the written rows, including `<thead>`; that a
    template reference then needs `{ read: ElementRef }`; and that `zdTableCell` belongs only to the grid.
  - Keep "data table" and `zdDataTable` out of the page, but keep "data table" as a search keyword.
  - Update `entry-points.md`, build-plan row DSP-17, the changeset, the search index, the API review
    record, and the assertions list in `docs/testing/consumer-compatibility.md`.
  - Update the title and description of PR #6, once the maintainer agrees to push.
  - After approval, mark the amendment in ADR 0030 and its README row Accepted.
- **Starts at:** `projects/components/data-table/src/data-table.ts`, `projects/docs/src/app/content/table.content.ts`
- **Depends on:** T5
- **Status:** Done, except the text of PR #6, which waits for the push
- **Tests:** `table-data.spec.ts` (component) protects three tables in one template: a written one keeps its
  rows, a drawn one has the same styling classes, and one with `zdTableGrid` and a static `columns` attribute
  keeps its rows. It also checks that
  `zdTableImports` holds exactly its seven classes. The existing specs keep their assertions and only change names. Both consumer
  fixtures, `app.ts` and `app.ssr.ts`, get one written and one drawn table through `zdTableImports`;
  `smoke()` and `smokeSsr()` assert the written row, the drawn row and the `table` class on both.
- **Verify:**
  - Run `git grep --untracked -niE "data-?table|data table"`; expect only decision and review records, the search keyword
    and unrelated words.
  - Run `npm run test:consumer -- minimum`, then again with `--ssr`; expect both to pass.
  - Run every check under _Final acceptance_. After `git add -N etc/api`, review `git diff -M etc/api` and expect `zdTableImports`, renames and the
    selector only, and no change to `zordon-ui-table.api.md`.
  - Expect only the `showcase-table*` images to change.
- **Risk/recovery:** The drawn markup and its accessible names do not change, so the NVDA results stay valid;
  the accessibility snapshots in the browser spec must pass unedited.
- **Evidence (2026-12-29):** Every check under _Final acceptance_ passes locally, with Prettier run as `--end-of-line auto`. The packaged-app checks pass on Angular 22.0.0, with and without server rendering. Two independent reviews are recorded in [the review file](data-table-review.md#t7-implementation).

## Final acceptance

- **Checks, in this order:** `npm run format:check`, `npm run lint`, `npm run build:lib`,
  `npm run check:api`, `npm run test:tooling`, `npm run check:bundle-size`,
  `npm run release:package-dry-run`, `npm run test:lib:coverage`, `npm run test:lib:types`,
  `npm run typecheck:browser`, `npm run lint:browser`, `npm run test:browser`, `npm run test:ssr`,
  `npm run test:docs`, `npm run check:docs:search-index`, `npm run test:docs:ssr` and
  `npm run test:visual` all pass.
- **End state:** The fixture built from the _Public API_ example works in the browser. Existing
  `[zdTable]` and `zdTableGrid` tests pass unchanged.
- **Deferrals or blockers:** Manual screen-reader review and WebKit remain release gates, as for the
  current Table. The review must check whether read-only rows are announced as clickable. The component stays Planned until they are done.

## Handoff

- **Next action:** Push T7, update the text of PR #6, and merge it once CI passes. T6 stays optional. The maintainer approved the public API at Planned maturity on 2026-12-29, first under the old names and then under the T7 names.
- **Deviations:** T2 skips an undefined `displayed` key instead of throwing. T1 made conditional columns optional, so a fixed `displayed` list would otherwise crash for users who lack the column. A misspelled literal key still fails the build. In T5, the `showcase-table-grid--*` images changed as well as `showcase-table--*`: the grid is the same size, but it sits at another fraction of a pixel on the longer page.
- **Reviews:** [Findings and decisions](data-table-review.md) from two independent reviewers over two rounds. All round 2 findings were accepted and applied; both reviewers said no further round was needed once they were.
