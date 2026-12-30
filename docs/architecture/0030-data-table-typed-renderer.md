# ADR 0030: Table that draws rows from typed columns

Status: Accepted. Date: 2026-12-28. Amended on 2026-12-29 (one table name) and 2026-12-30 (no import array): Accepted.

The first amendment changes names and the selector. The second removes `zdTableImports`, an array with every import that
the first had added. Nothing was merged or published in between, so this record is edited in place.

This supersedes one part of [ADR 0029](0029-table-aria-and-cdk-composition.md): the
decision not to provide a Zordon data renderer. The native `[zdTable]` directive and the manual
`zdTableGrid` directives from ADR 0029 stay as they are.

## Context

Data-driven tables currently need either hand-written Aria rows with an ID per cell, or CDK Table
templates. CDK templates are verbose and do not type the row. Neither covers sorting state, row
selection, row expansion, an empty state or conditional classes.

ADR 0029 gave two reasons. It did not want to duplicate CDK's renderer, and it kept CDK templates apart
from Aria cells because Angular Aria 21.2 discovered rows and cells through content queries. The first
reason no longer outweighs the missing types, sorting, selection and expansion. The second still
holds for CDK templates, but not for a renderer of our own: Aria 22.3.5 registers rows and cells
through dependency injection and a sorted collection.

Spikes on 2026-12-28 (Angular 22.3.4, jsdom) showed:

- a component on a native `<table>` can render rows from consumer templates, project `caption`,
  `colgroup` and `tfoot`, render on the server and hydrate without replacing its nodes;
- a template bound to a column object, or to the column set, gets a typed row and value, and misuse
  fails the build. A template with no typed binding silently gets `any`;
- Aria cell navigation works across rows that the component renders;
- (2026-12-29, Angular 22.0.0 and 22.3.4) a component on `table[zdTable][columns]` that hosts
  `ZdTable` works beside the directly imported `ZdTable`. Angular creates one `ZdTable` per table,
  and a table without `columns` keeps its own content;
- a cell still finds its widget with a content query, so a widget in a content-only template is not
  connected, while a template that contains both the `<td>` and the widget is;
- CDK row and cell templates still cannot host Aria cells.

## Decision

- There is one table, `zdTable`. Alone it styles rows the consumer writes. With `[columns]` it also
  draws the rows. Moving from one to the other adds inputs and removes the written rows; the host
  element and its styling inputs stay. A template reference on the table then means the component, so
  reading the element needs `{ read: ElementRef }`.
- The drawing part is the component `ZdTableData`, on `table[zdTable][columns]:not([zdTableGrid])`,
  in its own entry point, `@pranxy/zordon-ui/table-data`. The host is the consumer's native table. It
  composes `ZdTable` as a host directive for size, zebra and pinning.
- Every other name except `zdSortRows` starts with `zdTable` too. `zdTableCell` is the keyboard grid's
  cell, so the content templates are `zdTableHeaderContent` and `zdTableCellContent`, beside
  `zdTableCellElement`.
- Import parts one by one, as in the rest of the library. A table that draws rows needs `ZdTableData`,
  which includes `ZdTable`, and the directive of each template it uses.
- Define columns with `zdTableColumns<Row>()({...})`. Object keys are the column keys.
  Every template that receives a row binds a column or the column set, never a string name. Binding a
  column from another set cannot be caught by the compiler, so it throws at runtime.
- Offer increasing levels of control: column options, class functions, a cell content template, a
  template that owns the cell element, and finally `[zdTable]` with consumer markup. Parts the library
  draws itself (sort button, checkbox, toggle, header, expansion and empty cells) take consumer
  classes through one typed `classes` input. Their behavior is replaced by writing an ordinary column
  that uses the same models.
- The table holds sort, selection and expansion **state** as two-way models. The owner supplies
  rows already sorted, filtered and paged. A pure `zdSortRows` helper covers local lists. Paging
  stays in `zd-pagination`.
- Keep native table semantics by default. A cell-navigation grid is a separate, later component that
  uses the same column API. It goes ahead only if a browser proof succeeds, and it does not block the
  semantic table. In it, a cell with a control must use the template that owns the cell element. Until
  it exists, `[columns]` together with `zdTableGrid` fails the build.
- Keep the renderer in its own entry point. Bundlers split code by file, so in a shared one a page with
  only a styled table would also load the renderer once any lazy page used it. In a production build on
  Angular 22.0.0 that raised the first load from 148.3 to 163.6 kB (44.2 to 48.1 kB transferred). The
  shared file would also be about 50 kB raw, over the 40 KiB budget. This is an exception to the rule in
  [Named parts and slots](../foundations/named-parts-and-slots.md) that a root and its parts share an
  entry point; ADR 0006 keeps variants with different dependencies separately importable.
- Keep CDK Table with `[zdTable]` working, but stop presenting it as the recommended data table.

## Alternatives considered

- **Two names, `zdTable` and `zdDataTable`.** The first version of this record. Rejected by the
  maintainer: needing one more feature should not mean changing to another component.
- **Rename only the selector and keep `zdDataTable*` for the rest.** A smaller change, but the second
  name stays in every template and import.
- **One array with every import (`zdTableImports`).** It prevents the two silent mistakes listed below.
  Rejected by the maintainer: most tables use one or two of its seven classes, and no other component
  has such an array.
- **Wrap CDK Table.** Mature, but its templates are untyped and cannot host Aria cells.
- **A `<zd-data-table>` element.** Hides the native table, so classes, ARIA attributes, caption and
  footer would each need forwarding.
- **String-keyed templates, as in Mary UI.** Shorter, but a typo or wrong row type is only found at
  runtime.
- **Sort and page inside the table.** Saves one `computed` for local lists, but needs a second mode
  for server data and conflicts with ADR 0024's owner-held pagination state.

## Consequences

- Zordon owns a renderer and its tests. Virtual scrolling, resizing and column dragging are not
  included.
- Using `[columns]` without the renderer imported fails the build. Two other mistakes do
  not: a written table beside a drawn one is unstyled without `ZdTable`, and a template is ignored
  without its directive. The documentation warns about both. From Angular 22.3 the
  compiler option `strictNgTemplateTypes` reports the second one, except for `zdTableEmpty`, which binds nothing.
- `<ng-template [zdTableCell]>` compiles but does nothing, because that name belongs to the grid.
- `zdTableColumns<Row>()({...})` needs two calls, because TypeScript cannot take one explicit
  type argument and infer the others.
- Grid mode depends on Aria's developer-preview registration. It must be re-tested on every Aria
  upgrade.

## Confirmation

Unit, type, browser, accessibility and SSR checks are listed per task in the
[Data Table plan](../../adrs/work/data-table.md).

## References

- [ADR 0002](0002-component-api-and-composition.md), [ADR 0008](0008-angular-aria.md),
  [ADR 0024](0024-pagination-state-and-native-navigation.md)
- [Mary UI Table](https://mary-ui.com/docs/components/table), the feature reference for this work
