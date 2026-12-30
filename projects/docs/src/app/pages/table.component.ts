import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import {
  ZdTable,
  ZdTableGrid,
  ZdTableRow,
  ZdTableCell,
  ZdTableCellWidget,
} from '@pranxy/zordon-ui/table';

import { flagOf, sizeOf } from '../content/form-controls.content';
import {
  basicTableFiles,
  rowHeadersCode,
  selectableTableFiles,
  sortedTableFiles,
  templateTableFiles,
  interactiveTableFiles,
  tablePlaygroundControls,
  tablePlaygroundSnippet,
  tableReference,
} from '../content/table.content';
import {
  DocsCalloutComponent,
  DocsExampleComponent,
  DocsPlaygroundComponent,
  DocsPlaygroundPreviewDirective,
  DocsReferencePageComponent,
  DocsSectionComponent,
} from '../ui';
import {
  BasicTableComponent,
  SelectableTableComponent,
  SortedTableComponent,
  TemplateTableComponent,
} from './table-examples.component';

/** Loads the daisyUI classes the examples emit, only while this page is in use. */
@Component({
  selector: 'docs-table-daisy-styles',
  template: '',
  styleUrls: [
    './styles/table.daisy.css',
    './styles/checkbox.daisy.css',
    './styles/join.daisy.css',
    './styles/link.daisy.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
})
class TableDaisyStylesComponent {}

@Component({
  selector: 'docs-table-page',
  imports: [
    BasicTableComponent,
    SelectableTableComponent,
    SortedTableComponent,
    TemplateTableComponent,
    DocsCalloutComponent,
    DocsExampleComponent,
    DocsPlaygroundComponent,
    DocsPlaygroundPreviewDirective,
    DocsReferencePageComponent,
    DocsSectionComponent,
    TableDaisyStylesComponent,
    ZdTable,
    ZdTableGrid,
    ZdTableRow,
    ZdTableCell,
    ZdTableCellWidget,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-table-daisy-styles />
    <docs-reference-page [reference]="reference">
      <docs-playground
        docsReferencePlayground
        label="Table"
        [controls]="controls"
        [snippet]="snippet"
      >
        <ng-template docsPlaygroundPreview let-values>
          <div class="scroller" tabindex="0" role="region" aria-label="Deployments, scrollable">
            <table
              zdTable
              [size]="sizeOf(values)"
              [zebra]="flagOf(values, 'zebra')"
              [pinRows]="flagOf(values, 'pinRows')"
              [pinCols]="flagOf(values, 'pinCols')"
            >
              <caption>
                Monthly deployments
              </caption>
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  @for (month of months; track month) {
                    <th scope="col">{{ month }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of deployments; track row.service) {
                  <tr>
                    <th scope="row">{{ row.service }}</th>
                    @for (count of row.counts; track $index) {
                      <td>{{ count }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </ng-template>
      </docs-playground>

      <docs-section
        id="row-headers"
        level="3"
        heading="Row headers"
        description="Headers in both directions: each value is announced with its plan and its limit."
      >
        <docs-example label="plans.html" [code]="rowHeadersCode">
          <table zdTable class="plans">
            <caption>
              Plan limits
            </caption>
            <thead>
              <tr>
                <td></td>
                <th scope="col">Free</th>
                <th scope="col">Team</th>
              </tr>
            </thead>
            <tbody>
              @for (limit of limits; track limit.name) {
                <tr>
                  <th scope="row">{{ limit.name }}</th>
                  <td>{{ limit.free }}</td>
                  <td>{{ limit.team }}</td>
                </tr>
              }
            </tbody>
          </table>
        </docs-example>
      </docs-section>
      <docs-section
        id="rows-from-data"
        level="3"
        heading="Rows from your data"
        description="Import ZdTableData, add rows, columns and rowKey, and leave out your own thead and tbody: the same zdTable now draws them. A column reads the property with its key, or its value function."
      >
        <docs-example label="Rows from your data" [files]="basicTableFiles">
          <docs-basic-table />
        </docs-example>
      </docs-section>
      <docs-section
        id="templates"
        level="3"
        heading="Templates, links and classes"
        description="Bind a template to a column to draw its header or cells; the row and value keep their types. Add columns of your own for actions, and classes per column, cell or row."
      >
        <docs-example label="Templates and classes" [files]="templateTableFiles">
          <docs-template-table />
        </docs-example>
      </docs-section>
      <docs-callout variant="warning">
        <strong>Import the directive of each template you use.</strong> Without it, Angular ignores
        the template and the build still passes. From Angular 22.3, add
        <code>"strictNgTemplateTypes": true</code> to the <code>angularCompilerOptions</code> in
        your tsconfig.json to make the build fail instead. It does not cover
        <code>zdTableEmpty</code>, which binds nothing.
      </docs-callout>
      <docs-section
        id="sorting"
        level="3"
        heading="Sorting and pages"
        description="The table holds the sort state and never moves your rows. Sort and page them yourself, or on the server, and pass in the rows to show."
      >
        <docs-example label="Sorting and pages" [files]="sortedTableFiles">
          <docs-sorted-table />
        </docs-example>
      </docs-section>
      <docs-section
        id="selection"
        level="3"
        heading="Selection and details"
        description="Checkboxes and expand buttons update lists of row keys. Selected keys stay when their rows are on another page."
      >
        <docs-example label="Selection and details" [files]="selectableTableFiles">
          <docs-selectable-table />
        </docs-example>
      </docs-section>
      <docs-section
        id="interactive-grid"
        level="3"
        heading="Keyboard grid"
        description="Use Angular Aria cell navigation when people work across rows and controls. You own the rows and columns, so ordinary Angular control flow can change either."
      >
        <docs-example label="Keyboard grid" [files]="interactiveTableFiles">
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
              Tab into the grid, then use arrow keys to move between cells. For complex controls,
              press Enter to use a cell's controls; Escape returns to cell navigation. Space toggles
              a focused checkbox.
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
        </docs-example>
      </docs-section>
    </docs-reference-page>
  `,
  styles: `
    .scroller {
      inline-size: 100%;
      max-block-size: 14rem;
      overflow: auto;
      border: 1px solid var(--docs-border);
      border-radius: var(--docs-radius-md);
      background: var(--docs-surface);
    }

    .scroller:focus-visible {
      outline: 2px solid var(--docs-accent);
      outline-offset: 2px;
    }

    caption {
      padding-block: var(--docs-space-2);
      font-weight: var(--docs-weight-semibold);
      text-align: start;
      padding-inline: var(--docs-space-4);
    }

    td {
      font-variant-numeric: tabular-nums;
    }

    .table-demo {
      inline-size: 100%;
    }
    .table-action {
      padding: var(--docs-space-2) var(--docs-space-3);
      border: 1px solid var(--docs-border-strong);
      border-radius: var(--docs-radius-md);
      color: var(--docs-text);
      background: var(--docs-surface);
      font: inherit;
      cursor: pointer;
    }
    [zdTableCell]:focus-visible,
    [zdTableCellWidget]:focus-visible,
    .table-action:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--docs-accent);
      outline-offset: 2px;
    }
    @media (forced-colors: active) {
      [zdTableCell]:focus-visible,
      [zdTableCellWidget]:focus-visible {
        outline-color: Highlight;
      }
    }
    .plans {
      inline-size: min(28rem, 100%);
    }
  `,
})
export class TablePageComponent {
  protected readonly basicTableFiles = basicTableFiles;
  protected readonly templateTableFiles = templateTableFiles;
  protected readonly sortedTableFiles = sortedTableFiles;
  protected readonly selectableTableFiles = selectableTableFiles;
  protected readonly interactiveTableFiles = interactiveTableFiles;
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

  protected readonly reference = tableReference;
  protected readonly controls = tablePlaygroundControls;
  protected readonly snippet = tablePlaygroundSnippet;
  protected readonly rowHeadersCode = rowHeadersCode;
  protected readonly flagOf = flagOf;
  protected readonly sizeOf = sizeOf;

  protected readonly months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'] as const;

  protected readonly deployments = [
    { service: 'API', counts: [12, 9, 14, 11, 16, 13, 10, 15] },
    { service: 'Web', counts: [20, 18, 22, 19, 25, 21, 17, 23] },
    { service: 'Search', counts: [4, 6, 5, 3, 7, 5, 6, 4] },
    { service: 'Email', counts: [2, 1, 3, 2, 2, 4, 1, 2] },
    { service: 'Billing', counts: [5, 7, 6, 8, 5, 6, 9, 7] },
    { service: 'Auth', counts: [3, 4, 2, 5, 3, 4, 3, 5] },
  ] as const;

  protected readonly limits = [
    { name: 'Projects', free: '3', team: 'Unlimited' },
    { name: 'Members', free: '1', team: '25' },
    { name: 'Storage', free: '1 GB', team: '100 GB' },
  ] as const;
}
