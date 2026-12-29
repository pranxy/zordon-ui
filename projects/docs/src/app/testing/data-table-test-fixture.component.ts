import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ZdCheckbox } from '@pranxy/zordon-ui/checkbox';
import {
  ZdDataTable,
  ZdDataTableCell,
  ZdDataTableCellElement,
  zdDataTableColumns,
  ZdDataTableEmpty,
  ZdDataTableExpansion,
  ZdDataTableHeader,
  type ZdDataTableSort,
  zdSortRows,
} from '@pranxy/zordon-ui/data-table';

interface User {
  readonly id: number;
  readonly name: string;
  readonly admin: boolean;
  readonly city: { readonly name: string };
}

const people: readonly User[] = ['Ada', 'Grace', 'Joan', 'Mary', 'Edsger', 'Alan', 'Barbara'].map(
  (name, index) => ({
    id: index + 1,
    name,
    admin: index === 0,
    city: { name: index % 2 ? 'New York' : 'London' },
  }),
);

@Component({
  selector: 'docs-data-table-test-fixture',
  imports: [
    ZdCheckbox,
    ZdDataTable,
    ZdDataTableCell,
    ZdDataTableCellElement,
    ZdDataTableEmpty,
    ZdDataTableExpansion,
    ZdDataTableHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './data-table-daisy-fixture.css',
  template: `
    <main class="data-table-fixture" [dir]="rtl() ? 'rtl' : 'ltr'">
      <h1>Data table fixture</h1>
      <button type="button" (click)="rtl.set(!rtl())">Toggle direction</button>
      <button type="button" (click)="users.set(users().length ? [] : people)">Toggle rows</button>
      <p role="status">{{ message() }}</p>

      <table
        zdDataTable
        zebra
        [rows]="visible()"
        [columns]="columns"
        [rowKey]="byId"
        selectable
        [rowSelectable]="notAdmin"
        [(selected)]="selected"
        expandable
        [rowExpandable]="notAdmin"
        [(expanded)]="expanded"
        [(sort)]="sort"
        [classes]="{
          checkbox: 'checkbox-primary checkbox-sm',
          sortButton: 'w-full',
          sortIndicator: 'ms-2',
        }"
        (rowClick)="message.set('Clicked ' + $event.row.name)"
      >
        <caption>
          Users
        </caption>
        <ng-template [zdDataTableCell]="columns.city" let-city="value">{{ city }}</ng-template>
        <ng-template [zdDataTableCell]="columns.actions" let-user>
          <button type="button" (click)="message.set('Editing ' + user.name)">
            Edit {{ user.name }}
          </button>
        </ng-template>
        <ng-template [zdDataTableExpansion]="columns" let-user>
          {{ user.name }} lives in {{ user.city.name }}.
        </ng-template>
        <ng-template zdDataTableEmpty>No users yet</ng-template>
        <tfoot>
          <tr>
            <td colspan="5">Total: {{ users().length }}. Selected: {{ selected().length }}</td>
          </tr>
        </tfoot>
      </table>

      @for (owner of owners; track owner) {
        <div
          class="data-table-scroller"
          tabindex="0"
          role="region"
          [attr.aria-label]="'Pinned by ' + owner"
        >
          <table
            zdDataTable
            pinRows
            pinCols
            [rows]="people"
            [columns]="pinnedColumns"
            [rowKey]="byId"
            [attr.aria-label]="'Pinned by ' + owner"
          >
            @if (owner === 'template') {
              <ng-template
                [zdDataTableCellElement]="pinnedColumns.name"
                let-name="value"
                let-cellClass="cellClass"
              >
                <th scope="row" [class]="cellClass">{{ name }}</th>
              </ng-template>
            }
            <ng-template [zdDataTableHeader]="pinnedColumns.admin">
              <input type="checkbox" zdCheckbox aria-label="Every admin" />
            </ng-template>
            <ng-template [zdDataTableCell]="pinnedColumns.admin" let-user let-admin="value">
              <input
                type="checkbox"
                zdCheckbox
                [checked]="admin"
                [attr.aria-label]="'Admin: ' + user.name"
              />
            </ng-template>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <th><input type="checkbox" zdCheckbox aria-label="Footer admin" /></th>
                <th>City</th>
                <th>ID</th>
              </tr>
            </tfoot>
          </table>
        </div>
      }
    </main>
  `,
  styles: `
    .data-table-fixture {
      padding: 1rem;
    }
    .data-table-scroller {
      inline-size: 20rem;
      block-size: 12rem;
      margin-block: 1rem;
      overflow: auto;
    }
    .data-table-scroller :is(th, td) {
      min-inline-size: 10rem;
    }
  `,
})
export class DataTableTestFixtureComponent {
  protected readonly people = people;
  protected readonly owners = ['table', 'template'] as const;
  protected readonly rtl = signal(false);
  protected readonly users = signal(people);
  protected readonly message = signal('Nothing clicked');
  protected readonly byId = (user: User): number => user.id;
  protected readonly columns = zdDataTableColumns<User>()({
    name: { header: 'Name', rowHeader: true, sortable: true },
    city: {
      header: 'City',
      value: user => user.city.name,
      sortable: true,
      class: 'hidden lg:table-cell',
      cellClass: user => (user.admin ? 'bg-warning/20' : null),
    },
    actions: { header: 'Actions' },
  });
  /** Starts sorted, with a selected and an expanded row, to check server rendering. */
  private readonly initialState = inject(ActivatedRoute).snapshot.queryParamMap.has('initialState');
  protected readonly sort = signal<ZdDataTableSort<'name' | 'city' | 'actions'> | null>(
    this.initialState ? { column: 'name', direction: 'desc' } : null,
  );
  protected readonly selected = signal<readonly number[]>(this.initialState ? [2] : []);
  protected readonly expanded = signal<readonly number[]>(this.initialState ? [3] : []);
  protected readonly notAdmin = (user: User): boolean => !user.admin;
  protected readonly visible = computed(() => zdSortRows(this.users(), this.columns, this.sort()));
  protected readonly pinnedColumns = zdDataTableColumns<User>()({
    name: { header: 'Name', rowHeader: true },
    admin: { header: 'Admin' },
    city: { header: 'City', value: user => user.city.name },
    id: { header: 'ID' },
  });
}
