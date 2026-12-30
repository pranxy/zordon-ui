import type { DocsCodeFile } from '../ui/code/code-tabs.component';
import type {
  PlaygroundControl,
  PlaygroundTemplateSnippet,
} from '../ui/reference/playground.component';
import type { DocsReference } from '../ui/reference/reference-page.component';
import {
  apiColumns,
  modifierClasses,
  plannedNotice,
  sizeControl,
  sizeRow,
  tailwindSource,
} from './form-controls.content';

/**
 * Table reference content. Mirrors projects/components/table/src/table.ts,
 * projects/components/table-data/src/, docs/components/table.md and the live examples in
 * pages/table-examples.component.ts — update them together.
 */

export const tableReference: DocsReference = {
  id: 'table',
  heading: 'Table',
  description:
    'Style a table you write, let it draw rows from typed columns with sorting, selection and details, or add Angular Aria keyboard navigation.',
  notice: plannedNotice,
  install: {
    description:
      'For rows you write, import ZdTable. For a table that draws its rows, import ZdTableData, which includes ZdTable, and the directive of each template you use. If the same component also has a table you write, import ZdTable too, or that one stays unstyled. A keyboard grid also needs the grid directives. Register the classes with Tailwind, including the checkbox classes when rows are selectable and any class you pass in columns or classes. The examples also use Pagination and Link, so register the classes from their pages too.',
    importCode: `// Rows you write
import { ZdTable } from '@pranxy/zordon-ui/table';

// Rows the table draws
import { zdTableColumns, ZdTableData } from '@pranxy/zordon-ui/table-data';`,
    stylesCode: tailwindSource(
      modifierClasses('table', {
        colors: false,
        extra: ['table-zebra', 'table-pin-rows', 'table-pin-cols', 'checkbox'],
      }),
    ),
  },
  playgroundDescription:
    'This table has rows you write. To draw rows from your data, see Rows from your data below; these inputs work there too. Pinned rows and columns stick while the table scrolls inside its wrapper; scroll the preview to see them.',
  api: {
    description:
      'There is one zdTable. It styles the rows you write, and draws the rows itself once you add columns. ZdTableGrid, ZdTableRow, ZdTableCell and ZdTableCellWidget compose Angular Aria interaction for rows you write; combining zdTableGrid with columns fails the build.',
    tables: [
      {
        id: 'row-inputs',
        heading: 'Inputs for drawing rows',
        caption: 'Inputs and models for drawing rows',
        columns: apiColumns,
        rows: [
          {
            name: 'rows',
            type: 'readonly Row[]',
            default: 'required',
            description: 'The rows to show, already sorted, filtered and paged.',
          },
          {
            name: 'columns',
            type: 'ZdTableColumns',
            default: 'required',
            description: 'Columns from `zdTableColumns<Row>()({ … })`.',
          },
          {
            name: 'rowKey',
            type: '(row: Row) => string | number',
            default: 'required',
            description: 'Identifies a row. Selection and expansion are lists of these keys.',
          },
          {
            name: 'displayed',
            type: 'readonly ColumnKey[]',
            default: 'every column',
            description:
              'Column keys to show, in order. ColumnKey is the union of your column keys, such as "name" | "city". A key without a column is skipped, so columns can be conditional.',
          },
          {
            name: '[(sort)]',
            type: 'ZdTableSort<ColumnKey> | null',
            default: 'null',
            description: 'The sorted column and direction. The table never reorders rows.',
          },
          {
            name: 'selectable',
            type: 'boolean',
            default: 'false',
            description: 'Adds checkboxes and a select-all for the current rows.',
          },
          {
            name: '[(selected)]',
            type: 'readonly Key[]',
            default: '[]',
            description:
              'Selected row keys. To refuse or limit a change, set a new array; ignoring the event is not enough.',
          },
          {
            name: 'rowSelectable',
            type: '(row: Row) => boolean',
            default: 'every row',
            description: 'Disables the checkbox of a row and leaves it out of select-all.',
          },
          {
            name: 'expandable',
            type: 'boolean',
            default: 'false',
            description: 'Adds a button per row that opens the zdTableExpansion template.',
          },
          {
            name: '[(expanded)]',
            type: 'readonly Key[]',
            default: '[]',
            description: 'Expanded row keys. Works without expandable, for a button of your own.',
          },
          {
            name: 'rowExpandable',
            type: '(row: Row) => boolean',
            default: 'every row',
            description: 'Leaves the expand button out for a row.',
          },
          {
            name: 'rowClass',
            type: '(row: Row) => string | null | undefined',
            default: '—',
            description: 'Classes for a row.',
          },
          {
            name: 'classes',
            type: 'ZdTableClasses',
            default: '{}',
            description:
              'Classes for the parts the table draws: header, sortButton, sortIndicator, controlCell, checkbox, toggle, expansionRow, expansionCell and emptyCell.',
          },
          {
            name: 'labels',
            type: 'Partial<ZdTableLabels>',
            default: 'English',
            description:
              'Replaces the text and control names, for translation. Three of them are functions; see Types.',
          },
          {
            name: '(rowClick)',
            type: '{ row, event }',
            default: 'output',
            description:
              'Emits for a click on a row outside its links, buttons and other controls.',
          },
          {
            name: 'size / zebra / pinRows / pinCols',
            type: 'see Inputs',
            default: '—',
            description: 'The styling inputs, the same as for rows you write.',
          },
        ],
      },
      {
        id: 'column-options',
        heading: 'Column options',
        caption: 'Table column options',
        columns: apiColumns,
        rows: [
          {
            name: 'header',
            type: 'string',
            default: 'required',
            description: 'Text of the header cell.',
          },
          {
            name: 'value',
            type: '(row: Row) => Value',
            default: 'row[key]',
            description: 'Reads the cell value. The template value has the same type.',
          },
          {
            name: 'rowHeader',
            type: 'boolean',
            default: 'false',
            description:
              'Marks the column that names each row. It renders as a row header, and its text or number names the row controls; other values fall back to the row number. Use it on one column.',
          },
          {
            name: 'sortable',
            type: 'boolean',
            default: 'false',
            description: 'Adds a sort button to the header.',
          },
          {
            name: 'sortValue',
            type: '(row: Row) => string | number | Date | …',
            default: 'value',
            description:
              'Value zdSortRows compares. Set it when the cell value is an object, which has no order.',
          },
          {
            name: 'class / headerClass',
            type: 'string',
            default: '—',
            description:
              'Classes for the whole column, or for its header only. headerClass also aligns a sort button.',
          },
          {
            name: 'cellClass',
            type: 'string | (row: Row) => string | null | undefined',
            default: '—',
            description: 'Classes for body cells, fixed or chosen per row.',
          },
        ],
      },
      {
        id: 'template-directives',
        heading: 'Templates',
        caption: 'Table template directives',
        columns: apiColumns,
        rows: [
          {
            name: '[zdTableHeaderContent]',
            type: 'column',
            default: '—',
            description:
              'Header content. Receives the column and direction. Keep controls out of it when the column is sortable, because it renders inside the sort button.',
          },
          {
            name: '[zdTableCellContent]',
            type: 'column',
            default: '—',
            description:
              'Cell content. Receives the row, value, index and column. Not zdTableCell, which belongs to the keyboard grid.',
          },
          {
            name: '[zdTableCellElement]',
            type: 'column',
            default: '—',
            description:
              'The whole <td>, or <th scope="row"> for the rowHeader column. Also receives cellClass; bind it to the element.',
          },
          {
            name: '[zdTableExpansion]',
            type: 'columns',
            default: '—',
            description: 'Content of an expanded row. Receives the row and index.',
          },
          {
            name: 'zdTableEmpty',
            type: '—',
            default: '—',
            description: 'Content shown when there are no rows.',
          },
          {
            name: 'caption, colgroup, tfoot',
            type: 'content',
            default: '—',
            description:
              'Native elements you write inside the table are placed where HTML expects them.',
          },
        ],
      },
      {
        id: 'inputs',
        heading: 'Inputs',
        caption: 'Table inputs',
        columns: apiColumns,
        rows: [
          sizeRow('ZdTableSize', 'table'),
          {
            name: 'zebra',
            type: 'boolean',
            default: 'false',
            description: 'Adds `table-zebra`: alternate row backgrounds.',
          },
          {
            name: 'pinRows',
            type: 'boolean',
            default: 'false',
            description: 'Adds `table-pin-rows`: `thead` and `tfoot` rows stick while scrolling.',
          },
          {
            name: 'pinCols',
            type: 'boolean',
            default: 'false',
            description: 'Adds `table-pin-cols`: `th` cells in body rows stick horizontally.',
          },
        ],
      },
      {
        id: 'grid-inputs',
        heading: 'Interactive grid inputs',
        caption: 'Angular Aria composition',
        columns: apiColumns,
        rows: [
          {
            name: 'zdTableGrid',
            type: 'directive',
            default: '—',
            description:
              'Adds a grid role and Angular Aria cell navigation to the table. Provide a caption or accessible name.',
          },
          {
            name: 'gridRowWrap / gridColWrap',
            type: "'loop' | 'continuous' | 'nowrap'",
            default: "'loop'",
            description: 'Controls row and column edge navigation. The example uses nowrap.',
          },
          {
            name: 'gridDisabled / gridSoftDisabled',
            type: 'boolean',
            default: 'false / true',
            description: 'Disables grid interaction; soft-disabled cells remain focusable.',
          },
          {
            name: 'gridFocusMode',
            type: "'roving' | 'activedescendant'",
            default: "'roving'",
            description: 'Selects the Angular Aria focus strategy.',
          },
          {
            name: 'gridEnableSelection / gridMulti',
            type: 'boolean',
            default: 'false',
            description:
              'Opt into cell selection or multiple selection. Application checkbox state is separate.',
          },
          {
            name: 'gridSelectionMode',
            type: "'follow' | 'explicit'",
            default: "'follow'",
            description:
              'Controls whether enabled cell selection follows focus or requires activation.',
          },
          {
            name: 'zdTableRow',
            type: 'directive',
            default: '—',
            description: 'Marks each header, body or footer row in a manually authored grid.',
          },
          {
            name: 'tableRowIndex',
            type: 'number | undefined',
            default: 'undefined',
            description: 'Optional row index on zdTableRow.',
          },
          {
            name: 'cellRole',
            type: "'gridcell' | 'columnheader' | 'rowheader'",
            default: "'gridcell'",
            description:
              'On zdTableCell. Use columnheader or rowheader for header cells and retain native scope.',
          },
          {
            name: 'cellId',
            type: 'string',
            default: 'required',
            description:
              'A document-unique ID, identical on the server and client, used for accessible focus references.',
          },
          {
            name: 'cellDisabled / cellSelected / cellSelectable',
            type: 'boolean',
            default: 'false / false / true',
            description:
              'Controls cell interaction and selection eligibility. cellSelected supports two-way binding through cellSelectedChange.',
          },
          {
            name: 'cellRowSpan / cellColSpan',
            type: 'number',
            default: '1',
            description: 'Sets the logical cell span and corresponding native/ARIA attributes.',
          },
          {
            name: 'cellRowIndex / cellColIndex',
            type: 'number | undefined',
            default: 'undefined',
            description: 'Optional explicit cell position.',
          },
          {
            name: 'zdTableCellWidget',
            type: 'directive',
            default: '—',
            description:
              'Registers a control within a grid cell for Angular Aria focus and activation.',
          },
          {
            name: 'widgetId',
            type: 'string',
            default: 'required',
            description: 'A document-unique ID, identical on the server and client.',
          },
          {
            name: 'widgetType',
            type: "'simple' | 'complex' | 'editable'",
            default: "'simple'",
            description: 'Identifies the control interaction. Buttons and checkboxes use simple.',
          },
          {
            name: 'widgetDisabled',
            type: 'boolean',
            default: 'false',
            description:
              'Marks a widget disabled for grid navigation. Also bind disabled on native controls.',
          },
          {
            name: 'widgetFocusTarget',
            type: 'HTMLElement | ElementRef | undefined',
            default: 'undefined',
            description:
              'Optional focus target for a widget with a separately rendered focusable element.',
          },
          {
            name: 'widgetActivated / widgetDeactivated',
            type: 'FocusEvent | KeyboardEvent | undefined',
            default: 'output',
            description: 'Emits when the widget enters or leaves control interaction.',
          },
          {
            name: 'active / isActivated',
            type: 'Signal<boolean>',
            default: 'read-only',
            description: 'State on the exported zdTableCellWidget directive instance.',
          },
          {
            name: 'activate() / deactivate()',
            type: 'void',
            default: 'method',
            description:
              'Enters or leaves widget interaction through its exported directive instance.',
          },
        ],
      },
    ],
    typesLabel: 'Types and helpers',
    typesCode: `// @pranxy/zordon-ui/table-data
export interface ZdTableSort<Key extends string = string> {
  readonly column: Key;
  readonly direction: 'asc' | 'desc';
}

/** Text and control names. Pass the ones you want to replace in labels. */
export interface ZdTableLabels {
  readonly empty: string; // 'No results'
  readonly selectAll: string; // 'Select all rows'
  readonly selectRow: (rowName: string) => string; // 'Select Ada'
  readonly expandHeader: string; // 'Details'
  readonly expandRow: (rowName: string) => string; // 'Details of Ada'
  readonly rowName: (position: number) => string; // 'row 1', without a rowHeader value
}

/** Returns a sorted copy. Pass your app's LOCALE_ID as the locale for localized text order. */
export function zdSortRows(rows, columns, sort, locale = 'en-US'): Row[];

// @pranxy/zordon-ui/table
export type ZdTableSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';`,
  },
  accessibility: {
    description:
      'A table keeps native semantics and normal Tab navigation, also when it draws its rows. Adding zdTableGrid to rows you write enables the interactive grid pattern.',
    features: [
      {
        title: 'Caption it',
        body: 'A caption names the table; you can hide it visually and keep it for assistive technology.',
      },
      {
        title: 'Scope your headers',
        body: 'Use th with scope="col" for columns and scope="row" for each row’s key cell. When the table draws its rows, set rowHeader on one column; it also names the checkboxes and expand buttons.',
      },
      {
        title: 'Row clicks are a shortcut',
        body: 'rowClick works with a pointer only, so put a link or button for the same action in the row. Dragging to select text also emits it; check getSelection() before you navigate.',
      },
      {
        title: 'Hidden headers',
        body: 'Hide a drawn header with classes.header only when no column is sortable and selectable is off. Otherwise keyboard users reach controls they cannot see.',
      },
      {
        title: 'Scrollable wrapper',
        body: 'A scroll container needs tabindex="0", a role and a name so keyboard users can scroll it.',
      },
      {
        title: 'Choose the interaction',
        body: 'Let the table draw its rows for most data. Use the keyboard grid when people move across many controls cell by cell.',
      },
    ],
  },
  customization: {
    description:
      'Overflow, column widths and alignment are yours; wrap the table to let it scroll on small screens. Classes you pass in columns or classes land on elements the table renders, so use Tailwind utilities or global CSS: a rule in your component’s styles does not reach them.',
    table: {
      caption: 'Table customization',
      columns: [
        { key: 'name', label: 'Goal', kind: 'name' },
        { key: 'how', label: 'How' },
      ],
      rows: [
        {
          name: 'From your rows to columns',
          how: 'Add columns, rows and rowKey, import ZdTableData, and remove your thead and tbody: the table no longer shows them. A template reference on the table now means the component, so read the element with { read: ElementRef }.',
        },
        {
          name: 'Your own controls',
          how: 'Add a column with a cell template and update the sort, selected or expanded model from it.',
        },
        {
          name: 'Columns in a signal',
          how: 'Bind templates to the current columns: [zdTableCellContent]="columns().city".',
        },
        {
          name: 'Pinned columns',
          how: 'pinCols pins only the rowHeader column. Change the layer of a pinned cell with z-20! instead of z-20. A footer th stays pinned with scope="row".',
        },
        {
          name: 'Control column width',
          how: 'Pass an important width, such as w-16!, in classes.controlCell.',
        },
      ],
    },
    code: {
      label: 'deployments.html',
      language: 'html',
      code: `<div class="scroller" tabindex="0" role="region" aria-label="Deployments, scrollable">
  <table zdTable pinRows pinCols>…</table>
</div>`,
    },
  },
  ssr: 'Tables render on the server, with their sorting, selection and expanded rows. zdSortRows uses a fixed locale unless you pass one, so both sides agree on the order. Angular Aria adds managed focus to a keyboard grid after rendering. Keep initial rows and columns deterministic for hydration.',
};

export const tablePlaygroundControls: readonly PlaygroundControl[] = [
  sizeControl,
  { kind: 'boolean', key: 'zebra', defaultValue: true },
  { kind: 'boolean', key: 'pinRows', defaultValue: false },
  { kind: 'boolean', key: 'pinCols', defaultValue: false },
];

export const tablePlaygroundSnippet: PlaygroundTemplateSnippet = {
  render: attributes => `<div class="scroller" tabindex="0" role="region" aria-label="Deployments">
  <table zdTable${attributes}>
    <caption>Monthly deployments</caption>
    <thead>
      <tr><th scope="col">Service</th><th scope="col">Jan</th><th scope="col">Feb</th>…</tr>
    </thead>
    <tbody>
      <tr><th scope="row">API</th><td>12</td><td>9</td>…</tr>
    </tbody>
  </table>
</div>`,
};

export const rowHeadersCode = `<table zdTable>
  <caption>Plan limits</caption>
  <thead>
    <tr>
      <td></td>
      <th scope="col">Free</th>
      <th scope="col">Team</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Projects</th>
      <td>3</td>
      <td>Unlimited</td>
    </tr>
  </tbody>
</table>`;

export const interactiveTableFiles: readonly DocsCodeFile[] = [
  {
    label: 'keyboard-grid.html',
    language: 'html',
    code: '<div class="docs-stack table-demo">\n  <label class="docs-choice">\n    <input\n      type="checkbox"\n      [checked]="showGridStatus()"\n      (change)="showGridStatus.set(!showGridStatus())"\n    />\n    Show status column\n  </label>\n  <p id="grid-help">\n    Tab into the grid, then use arrow keys to move between cells. For complex controls, press Enter to use\n    a cell\'s controls; Escape returns to cell navigation. Space toggles a focused\n    checkbox.\n  </p>\n  <div class="scroller">\n    <table\n      zdTable\n      zdTableGrid\n      gridRowWrap="nowrap"\n      gridColWrap="nowrap"\n      aria-describedby="grid-help"\n    >\n      <caption>\n        Service controls\n      </caption>\n      <thead>\n        <tr zdTableRow>\n          <th\n            zdTableCell\n            cellId="service-controls-header-service"\n            cellRole="columnheader"\n            scope="col"\n          >\n            Service\n          </th>\n          @if (showGridStatus()) {\n            <th\n              zdTableCell\n              cellId="service-controls-header-status"\n              cellRole="columnheader"\n              scope="col"\n            >\n              Status\n            </th>\n          }\n          <th\n            zdTableCell\n            cellId="service-controls-header-alerts"\n            cellRole="columnheader"\n            scope="col"\n          >\n            Alerts\n          </th>\n          <th\n            zdTableCell\n            cellId="service-controls-header-action"\n            cellRole="columnheader"\n            scope="col"\n          >\n            Action\n          </th>\n        </tr>\n      </thead>\n      <tbody>\n        @for (service of services(); track service.id) {\n          <tr zdTableRow>\n            <th\n              zdTableCell\n              [cellId]="\'service-controls-name-\' + service.id"\n              cellRole="rowheader"\n              scope="row"\n            >\n              {{ service.name }}\n            </th>\n            @if (showGridStatus()) {\n              <td zdTableCell [cellId]="\'service-controls-status-\' + service.id">\n                {{ service.status }}\n              </td>\n            }\n            <td zdTableCell [cellId]="\'service-controls-alerts-\' + service.id">\n              <input\n                zdTableCellWidget\n                [widgetId]="\'service-alerts-\' + service.id"\n                type="checkbox"\n                [checked]="service.alerts"\n                [attr.aria-label]="\'Alerts for \' + service.name"\n                (change)="toggleAlerts(service.id)"\n              />\n            </td>\n            <td zdTableCell [cellId]="\'service-controls-action-\' + service.id">\n              <button\n                zdTableCellWidget\n                [widgetId]="\'service-restart-\' + service.id"\n                type="button"\n                class="table-action"\n                (click)="restart(service.name)"\n              >\n                <span>Restart {{ service.name }}</span>\n              </button>\n            </td>\n          </tr>\n        }\n      </tbody>\n    </table>\n  </div>\n  <p class="docs-status" role="status">{{ gridMessage() }}</p>\n</div>',
  },
  {
    label: 'keyboard-grid.ts',
    language: 'ts',
    code: "import { ChangeDetectionStrategy, Component, signal } from '@angular/core';\nimport { ZdTable, ZdTableGrid, ZdTableRow, ZdTableCell, ZdTableCellWidget } from '@pranxy/zordon-ui/table';\n\n@Component({\n  selector: 'example-keyboard-grid',\n  imports: [ZdTable, ZdTableGrid, ZdTableRow, ZdTableCell, ZdTableCellWidget],\n  changeDetection: ChangeDetectionStrategy.OnPush,\n  templateUrl: './keyboard-grid.html',\n  styleUrl: './table-example.css',\n})\nexport class KeyboardGridExample {\n  readonly showGridStatus = signal(true);\n  readonly gridMessage = signal('No restart requested.');\n  readonly services = signal([\n    { id: 'api', name: 'API', status: 'Healthy', alerts: true },\n    { id: 'web', name: 'Web', status: 'Healthy', alerts: false },\n  ]);\n\n  toggleAlerts(id: string): void {\n    this.services.update(rows => rows.map(row => row.id === id ? { ...row, alerts: !row.alerts } : row));\n  }\n\n  restart(name: string): void {\n    this.gridMessage.set('Restart requested for ' + name + '.');\n  }\n}",
  },
  {
    label: 'table-example.css',
    language: 'css',
    code: '.table-demo { inline-size: 100%; }\n.scroller { max-inline-size: 100%; overflow: auto; }\n[zdTableCell]:focus-visible, [zdTableCellWidget]:focus-visible,\n.table-action:focus-visible, input:focus-visible, .scroller:focus-visible {\n  outline: 2px solid currentColor;\n  outline-offset: 2px;\n}\n.table-action { font: inherit; cursor: pointer; }\n@media (forced-colors: active) {\n  [zdTableCell]:focus-visible, [zdTableCellWidget]:focus-visible { outline-color: Highlight; }\n}',
  },
];

export const basicTableFiles: readonly DocsCodeFile[] = [
  {
    label: 'basic.ts',
    language: 'ts',
    code: `import { Component, input } from '@angular/core';
import { zdTableColumns, ZdTableData } from '@pranxy/zordon-ui/table-data';

interface Item {
  id: string;
  name: string;
  group: { name: string };
  daisyClass: string;
}

@Component({
  selector: 'example-table',
  imports: [ZdTableData],
  template: \`
    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Components, scrollable">
      <table zdTable zebra [rows]="items()" [columns]="columns" [rowKey]="byId">
        <caption>Components</caption>
      </table>
    </div>
  \`,
})
export class TableExample {
  readonly items = input.required<Item[]>();
  readonly byId = (item: Item) => item.id;
  readonly columns = zdTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    group: { header: 'Group', value: item => item.group.name },
    daisyClass: { header: 'daisyUI class' },
  });
}`,
  },
];

export const templateTableFiles: readonly DocsCodeFile[] = [
  {
    label: 'templates.ts',
    language: 'ts',
    code: `import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ZdTableCellContent,
  zdTableColumns,
  ZdTableData,
  ZdTableHeaderContent,
} from '@pranxy/zordon-ui/table-data';
import { ZdLink } from '@pranxy/zordon-ui/link';

interface Item {
  id: string;
  name: string;
  group: { name: string };
  daisyClass: string;
}

@Component({
  selector: 'example-table-templates',
  imports: [RouterLink, ZdTableData, ZdTableHeaderContent, ZdTableCellContent, ZdLink],
  template: \`
    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Component links, scrollable">
      <table
        zdTable
        [rows]="items()"
        [columns]="columns"
        [rowKey]="byId"
        [rowClass]="feedbackClass"
      >
        <caption>Component links</caption>
        <ng-template [zdTableHeaderContent]="columns.daisyClass">
          <abbr title="Cascading Style Sheets">CSS</abbr> class
        </ng-template>
        <ng-template [zdTableCellContent]="columns.name" let-item let-name="value">
          <a zdLink [routerLink]="['/components', item.id]">{{ name }}</a>
        </ng-template>
        <ng-template [zdTableCellContent]="columns.actions" let-item>
          <button type="button" (click)="message.set('Pinned ' + item.name)">
            Pin {{ item.name }}
          </button>
        </ng-template>
      </table>
    </div>
    <p role="status">{{ message() }}</p>
  \`,
})
export class TableTemplatesExample {
  readonly items = input.required<Item[]>();
  readonly message = signal('Nothing pinned.');
  readonly byId = (item: Item) => item.id;
  readonly feedbackClass = (item: Item) =>
    item.group.name === 'Feedback' ? 'bg-warning/10' : null;
  readonly columns = zdTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    // Hidden on small screens, header and cells together.
    group: { header: 'Group', value: item => item.group.name, class: 'hidden sm:table-cell' },
    daisyClass: {
      header: 'CSS class',
      cellClass: item => (item.daisyClass === item.id ? null : 'font-bold'),
    },
    // Not a property of the row: its cell template draws it.
    actions: { header: 'Actions' },
  });
}`,
  },
];

export const sortedTableFiles: readonly DocsCodeFile[] = [
  {
    label: 'sorting.ts',
    language: 'ts',
    code: `import { Component, computed, input, signal } from '@angular/core';
import {
  zdTableColumns,
  ZdTableData,
  type ZdTableSort,
  zdSortRows,
} from '@pranxy/zordon-ui/table-data';
import { ZdPagination } from '@pranxy/zordon-ui/pagination';

interface Item {
  id: string;
  name: string;
  group: { name: string };
  daisyClass: string;
}

@Component({
  selector: 'example-table-sorting',
  imports: [ZdTableData, ZdPagination],
  template: \`
    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Sorted components, scrollable">
      <table
        zdTable
        [rows]="visible()"
        [columns]="columns"
        [rowKey]="byId"
        [(sort)]="sort"
        (sortChange)="page.set(1)"
      >
        <caption>Sorted components</caption>
      </table>
    </div>
    <zd-pagination
      label="Component pages"
      [page]="page()"
      [pageSize]="pageSize"
      [total]="items().length"
      (pageChange)="page.set($event)"
    />
  \`,
})
export class TableSortingExample {
  readonly items = input.required<Item[]>();
  readonly byId = (item: Item) => item.id;
  readonly pageSize = 3;
  readonly columns = zdTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true, sortable: true },
    group: { header: 'Group', value: item => item.group.name, sortable: true },
  });
  readonly page = signal(1);
  readonly sort = signal<ZdTableSort<'name' | 'group'> | null>({
    column: 'name',
    direction: 'asc',
  });
  // For rows sorted on a server, send sort() and page() with the request instead.
  readonly sorted = computed(() => zdSortRows(this.items(), this.columns, this.sort()));
  readonly visible = computed(() =>
    this.sorted().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize),
  );
}`,
  },
];

export const selectableTableFiles: readonly DocsCodeFile[] = [
  {
    label: 'selection.ts',
    language: 'ts',
    code: `import { Component, input, signal } from '@angular/core';
import { zdTableColumns, ZdTableData, ZdTableExpansion } from '@pranxy/zordon-ui/table-data';

interface Item {
  id: string;
  name: string;
  group: { name: string };
  daisyClass: string;
}

@Component({
  selector: 'example-table-selection',
  imports: [ZdTableData, ZdTableExpansion],
  template: \`
    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Your components, scrollable">
      <table
        zdTable
        zebra
        [rows]="items()"
        [columns]="columns"
        [rowKey]="byId"
        selectable
        [(selected)]="selected"
        expandable
        [(expanded)]="expanded"
        [classes]="{ checkbox: 'checkbox-primary checkbox-sm' }"
      >
        <caption>Your components</caption>
        <ng-template [zdTableExpansion]="columns" let-item>
          {{ item.name }} renders the <code>{{ item.daisyClass }}</code> class.
        </ng-template>
      </table>
    </div>
    <p role="status">{{ selected().length }} selected</p>
  \`,
})
export class TableSelectionExample {
  readonly items = input.required<Item[]>();
  readonly byId = (item: Item) => item.id;
  readonly selected = signal<readonly string[]>(['alert']);
  readonly expanded = signal<readonly string[]>(['button']);
  readonly columns = zdTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    group: { header: 'Group', value: item => item.group.name },
  });
}`,
  },
];
