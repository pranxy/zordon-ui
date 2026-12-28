# ADR 0030: Data Table with typed columns and its own renderer

Status: Accepted. Date: 2026-12-28.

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
- a cell still finds its widget with a content query, so a widget in a content-only template is not
  connected, while a template that contains both the `<td>` and the widget is;
- CDK row and cell templates still cannot host Aria cells.

## Decision

- Add `table[zdDataTable]` in a new entry point, `@pranxy/zordon-ui/data-table`. The host is the
  consumer's native table. It composes `ZdTable` as a host directive for size, zebra and pinning.
- Define columns with `zdDataTableColumns<Row>()({...})`. Object keys are the column keys.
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
  semantic table. In it, a cell with a control must use the template that owns the cell element.
- Put the renderer in its own entry point, because it depends on Checkbox and owns markup, while
  `[zdTable]` is styling only.
- Keep CDK Table with `[zdTable]` working, but stop presenting it as the recommended data table.

## Alternatives considered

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
- `zdDataTableColumns<Row>()({...})` needs two calls, because TypeScript cannot take one explicit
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
