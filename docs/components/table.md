# Table

**Component ID:** DSP-17  
**Entry points:** `@pranxy/zordon-ui/data-table`, `@pranxy/zordon-ui/table`

Choose by what you need:

- **Data Table** (`table[zdDataTable]`): draws rows from typed columns, with templates, sort state, selection and expandable rows. Use it for most data.
- **`[zdTable]`**: applies daisyUI table, size, zebra and pinning classes to a table you write yourself. Its `size`, `zebra`, `pinRows` and `pinCols` inputs are unchanged.
- **`zdTableGrid`** with `ZdTableRow`, `ZdTableCell` and `ZdTableCellWidget`: a manually written interactive grid. Angular Aria owns keyboard movement, cell focus and widget activation.

Do not add `zdTableGrid` to a `zdDataTable`. `ZdTable` with `CdkTableModule` also stays supported and keeps native table semantics, but CDK templates do not type the row. Do not combine CDK's generated rows and cells with the Aria grid directives, because Angular Aria does not discover them.

## Data Table

```ts
readonly columns = zdDataTableColumns<User>()({
  name: { header: 'Name', rowHeader: true, sortable: true },
  city: { header: 'City', value: user => user.city.name, class: 'hidden lg:table-cell' },
  actions: { header: 'Actions' },
});
readonly sort = signal<ZdDataTableSort<'name' | 'city' | 'actions'> | null>(null);
readonly visible = computed(() => zdSortRows(this.users(), this.columns, this.sort()));
readonly byId = (user: User) => user.id;
```

```html
<table
  zdDataTable
  [rows]="visible()"
  [columns]="columns"
  [rowKey]="byId"
  selectable
  [(selected)]="selected"
  expandable
  [(expanded)]="expanded"
  [(sort)]="sort"
>
  <caption>
    Users
  </caption>
  <ng-template [zdDataTableCell]="columns.actions" let-user>
    <a [routerLink]="['/users', user.id]">Open {{ user.name }}</a>
  </ng-template>
  <ng-template [zdDataTableExpansion]="columns" let-user>{{ user.bio }}</ng-template>
  <ng-template zdDataTableEmpty>No users yet</ng-template>
</table>
```

- **Columns.** A column reads the row property with its key, or its `value` function. Templates bind the column object, which types the row and value. When columns live in a signal, bind `columns().city`.
- **Rows.** The owner sorts, filters and pages. The table only holds the `sort`, `selected` and `expanded` state. `selected` and `expanded` are lists of row keys, and keep keys that are not in the current rows.
- **Sorting local rows.** `zdSortRows` returns a sorted copy, with empty values last. Its text order uses `en-US` so that the server and browser agree; pass the app's `LOCALE_ID` for localized order. Give a column with object values a `sortValue`.
- **Refusing a change.** Set a new array in `selectedChange` or `expandedChange`. Ignoring the event leaves the change in the table.
- **Translation.** `labels` replaces the text and control names: `empty`, `selectAll`, `expandHeader`, and the functions `selectRow`, `expandRow` and `rowName`. Row controls are named after the `rowHeader` column when its value is text or a number, and after the row number otherwise.
- **Own controls.** `selectable` and `expandable` only add the built-in columns. For different controls, write an ordinary column that updates the models, and name its controls.
- **Row clicks.** `rowClick` ignores links, buttons and other controls in the row. It works with a pointer only, so offer the same action through a link or button. Dragging to select text also emits it; check `getSelection()` before navigating. Bind it in the template: subscribing in code after the first render draws the rows again.

### Styling

Register the daisyUI classes you use, including `checkbox` for `selectable`, and every class you pass to the table. `class`, `headerClass`, `cellClass`, `rowClass` and `classes` add to the library's own classes. They land on elements the table renders, so use utilities or global CSS; a rule in your component's encapsulated `styles` does not reach them.

The component CSS is outside Tailwind's layers, so a few utilities need the important form:

- With `pinCols`, only the `rowHeader` column stays pinned. A plain `z-*` on a pinned cell has no effect. A footer `<th>` stays pinned only with `scope="row"`.
- Set the width of the checkbox and expand columns with `w-16!` in `classes.controlCell`.
- Align a sort button through the column's `headerClass`.

Hide the header with `classes.header: 'sr-only'` only when no column is sortable and `selectable` is off, or keyboard users reach invisible controls.

## Native table

```html
<table zdTable size="sm" zebra>
  <caption>
    Monthly deployments
  </caption>
  <thead>
    <tr>
      <th scope="col">Month</th>
      <th scope="col">Count</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">September</th>
      <td>12</td>
    </tr>
  </tbody>
</table>
```

## Interactive grid

Every cell requires `cellId` and every widget requires `widgetId`. Use a table-instance prefix plus stable row/column keys; IDs must be document-unique and identical during server rendering and hydration. The wrappers enforce explicit IDs because the installed Aria defaults use randomized IDs. Cell roles, identity and native spans are also rendered on the server. For runtime RTL changes, import CDK `Dir` or `BidiModule` and bind `[dir]` on an ancestor.

Import all five directives from the table entry point. Header and body rows need `zdTableRow`; all navigable cells need `zdTableCell`. Set `cellRole="columnheader"` or `cellRole="rowheader"` on header cells and keep their native `scope`. The grid's wrapping aliases are `gridRowWrap` and `gridColWrap`.

```html
<div class="docs-stack table-demo">
  <label class="docs-choice">
    <input
      type="checkbox"
      [checked]="showGridStatus()"
      (change)="showGridStatus.set(!showGridStatus())"
    />
    Show status column
  </label>
  <p id="grid-help">
    Tab into the grid, then use arrow keys to move between cells. For complex controls, press Enter
    to use a cell's controls; Escape returns to cell navigation. Space toggles a focused checkbox.
  </p>
  <div class="scroller">
    <table
      zdTable
      zdTableGrid
      gridRowWrap="nowrap"
      gridColWrap="nowrap"
      aria-describedby="grid-help"
    >
      <caption>
        Service controls
      </caption>
      <thead>
        <tr zdTableRow>
          <th
            zdTableCell
            cellId="service-controls-header-service"
            cellRole="columnheader"
            scope="col"
          >
            Service
          </th>
          @if (showGridStatus()) {
          <th
            zdTableCell
            cellId="service-controls-header-status"
            cellRole="columnheader"
            scope="col"
          >
            Status
          </th>
          }
          <th
            zdTableCell
            cellId="service-controls-header-alerts"
            cellRole="columnheader"
            scope="col"
          >
            Alerts
          </th>
          <th
            zdTableCell
            cellId="service-controls-header-action"
            cellRole="columnheader"
            scope="col"
          >
            Action
          </th>
        </tr>
      </thead>
      <tbody>
        @for (service of services(); track service.id) {
        <tr zdTableRow>
          <th
            zdTableCell
            [cellId]="'service-controls-name-' + service.id"
            cellRole="rowheader"
            scope="row"
          >
            {{ service.name }}
          </th>
          @if (showGridStatus()) {
          <td zdTableCell [cellId]="'service-controls-status-' + service.id">
            {{ service.status }}
          </td>
          }
          <td zdTableCell [cellId]="'service-controls-alerts-' + service.id">
            <input
              zdTableCellWidget
              [widgetId]="'service-alerts-' + service.id"
              type="checkbox"
              [checked]="service.alerts"
              [attr.aria-label]="'Alerts for ' + service.name"
              (change)="toggleAlerts(service.id)"
            />
          </td>
          <td zdTableCell [cellId]="'service-controls-action-' + service.id">
            <button
              zdTableCellWidget
              [widgetId]="'service-restart-' + service.id"
              type="button"
              class="table-action"
              (click)="restart(service.name)"
            >
              <span>Restart {{ service.name }}</span>
            </button>
          </td>
        </tr>
        }
      </tbody>
    </table>
  </div>
  <p class="docs-status" role="status">{{ gridMessage() }}</p>
</div>
```

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ZdTable,
  ZdTableGrid,
  ZdTableRow,
  ZdTableCell,
  ZdTableCellWidget,
} from '@pranxy/zordon-ui/table';

@Component({
  selector: 'example-keyboard-grid',
  imports: [ZdTable, ZdTableGrid, ZdTableRow, ZdTableCell, ZdTableCellWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './keyboard-grid.html',
  styleUrl: './table-example.css',
})
export class KeyboardGridExample {
  readonly showGridStatus = signal(true);
  readonly gridMessage = signal('No restart requested.');
  readonly services = signal([
    { id: 'api', name: 'API', status: 'Healthy', alerts: true },
    { id: 'web', name: 'Web', status: 'Healthy', alerts: false },
  ]);

  toggleAlerts(id: string): void {
    this.services.update(rows =>
      rows.map(row => (row.id === id ? { ...row, alerts: !row.alerts } : row)),
    );
  }

  restart(name: string): void {
    this.gridMessage.set('Restart requested for ' + name + '.');
  }
}
```

Tab enters the grid. Arrow keys navigate its cells; Enter enters control interaction and Escape returns to cell navigation. Use `zdTableCellWidget` on buttons, checkboxes and other controls. `widgetType` defaults to `simple`; `complex` and `editable` are available for controls that consume navigation keys. `widgetFocusTarget` optionally forwards focus to a separate element. For disabled native controls, bind both `[widgetDisabled]` and `[disabled]`.

## Focus and overflow

The grid example uses the following optional CSS. Configure daisyUI/Tailwind table candidates as documented by the main entry point. In the documentation site, focus colors use the site's theme tokens.

```css
.table-demo {
  inline-size: 100%;
}
.scroller {
  max-inline-size: 100%;
  overflow: auto;
}
[zdTableCell]:focus-visible,
[zdTableCellWidget]:focus-visible,
.table-action:focus-visible,
input:focus-visible,
.scroller:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
.table-action {
  font: inherit;
  cursor: pointer;
}
@media (forced-colors: active) {
  [zdTableCell]:focus-visible,
  [zdTableCellWidget]:focus-visible {
    outline-color: Highlight;
  }
}
```

Name each table with a caption or accessible label. A native table's scroll wrapper needs a name, region role and keyboard focus when scrolling is otherwise inaccessible. Interactive grids should preserve visible focus while navigating into off-screen cells. Keep data and columns deterministic across SSR and hydration.

Fetching, filtering, paging, editing, resizing and virtualization remain application-owned. Maturity remains Planned while WebKit, VoiceOver, a human screen-reader review and release checks are outstanding. The [accessibility review](table-accessibility-review.md) has the screen-reader checklist and the NVDA results.

## Public API review

Recorded on 2026-12-29 for the Data Table entry point.

- **Scope:** New `@pranxy/zordon-ui/data-table` entry point: `ZdDataTable`, its five template directives, `zdDataTableColumns`, `zdSortRows` and their types. The rendered `data-selected`, `data-expanded` and `aria-sort` attributes are part of the contract. `@pranxy/zordon-ui/table` is unchanged.
- **Maturity:** Planned.
- **Compatibility:** Additive, minor. No migration.
- **Alternatives:** CDK Table, untyped key-based templates and sorting inside the table; see [ADR 0030](../architecture/0030-data-table-typed-renderer.md).
- **Evidence:** Unit, type, browser, axe, SSR and hydration tests, the [API report](../../etc/api/zordon-ui-data-table.api.md), bundle budgets, and [independent reviews of each task](../../adrs/work/data-table-review.md).
- **Outcome:** Approved by the maintainer on 2026-12-29 for `@pranxy/zordon-ui/data-table` at Planned maturity. The independent reviews have no open findings.

## Sources

- [Angular Aria Grid](https://angular.dev/guide/aria/grid)
- [Angular CDK Table](https://material.angular.dev/cdk/table/overview)
- [daisyUI Table](https://daisyui.com/components/table/)
