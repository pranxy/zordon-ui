import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ZdDataTable,
  ZdDataTableCell,
  zdDataTableColumns,
  ZdDataTableExpansion,
  ZdDataTableHeader,
  type ZdDataTableSort,
  zdSortRows,
} from '@pranxy/zordon-ui/data-table';
import { ZdLink } from '@pranxy/zordon-ui/link';
import { ZdPagination } from '@pranxy/zordon-ui/pagination';

/** The live Data Table examples. Their source is in content/table.content.ts; update them together. */
interface Item {
  readonly id: string;
  readonly name: string;
  readonly group: { readonly name: string };
  readonly daisyClass: string;
}

const items: readonly Item[] = [
  { id: 'button', name: 'Button', group: { name: 'Actions' }, daisyClass: 'btn' },
  { id: 'alert', name: 'Alert', group: { name: 'Feedback' }, daisyClass: 'alert' },
  { id: 'tabs', name: 'Tabs', group: { name: 'Navigation' }, daisyClass: 'tabs' },
  { id: 'modal', name: 'Modal', group: { name: 'Actions' }, daisyClass: 'modal' },
  { id: 'menu', name: 'Menu', group: { name: 'Navigation' }, daisyClass: 'menu' },
  { id: 'toast', name: 'Toast', group: { name: 'Feedback' }, daisyClass: 'toast' },
  { id: 'badge', name: 'Badge', group: { name: 'Data display' }, daisyClass: 'badge' },
];
const byId = (item: Item): string => item.id;

@Component({
  selector: 'docs-basic-data-table',
  imports: [ZdDataTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="scroller" tabindex="0" role="region" aria-label="Components, scrollable">
      <table zdDataTable zebra [rows]="items" [columns]="columns" [rowKey]="byId">
        <caption>
          Components
        </caption>
      </table>
    </div>
  `,
  styleUrl: './styles/table-examples.css',
})
export class BasicDataTableComponent {
  protected readonly items = items.slice(0, 3);
  protected readonly byId = byId;
  protected readonly columns = zdDataTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    group: { header: 'Group', value: item => item.group.name },
    daisyClass: { header: 'daisyUI class' },
  });
}

@Component({
  selector: 'docs-template-data-table',
  imports: [RouterLink, ZdDataTable, ZdDataTableCell, ZdDataTableHeader, ZdLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="docs-stack">
      <div class="scroller" tabindex="0" role="region" aria-label="Component links, scrollable">
        <table
          zdDataTable
          [rows]="items"
          [columns]="columns"
          [rowKey]="byId"
          [rowClass]="feedbackClass"
        >
          <caption>
            Component links
          </caption>
          <ng-template [zdDataTableHeader]="columns.daisyClass">
            <abbr title="Cascading Style Sheets">CSS</abbr> class
          </ng-template>
          <ng-template [zdDataTableCell]="columns.name" let-item let-name="value">
            <a zdLink [routerLink]="['/components', item.id]">{{ name }}</a>
          </ng-template>
          <ng-template [zdDataTableCell]="columns.actions" let-item>
            <button type="button" class="table-action" (click)="message.set('Pinned ' + item.name)">
              Pin {{ item.name }}
            </button>
          </ng-template>
        </table>
      </div>
      <p class="docs-status" role="status">{{ message() }}</p>
    </div>
  `,
  styleUrl: './styles/table-examples.css',
})
export class TemplateDataTableComponent {
  protected readonly items = items.slice(0, 4);
  protected readonly byId = byId;
  protected readonly message = signal('Nothing pinned.');
  protected readonly feedbackClass = (item: Item): string | null =>
    item.group.name === 'Feedback' ? 'bg-warning/10' : null;
  protected readonly columns = zdDataTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    group: {
      header: 'Group',
      value: item => item.group.name,
      class: 'hidden sm:table-cell',
    },
    daisyClass: {
      header: 'CSS class',
      cellClass: item => (item.daisyClass === item.id ? null : 'font-bold'),
    },
    actions: { header: 'Actions' },
  });
}

@Component({
  selector: 'docs-sorted-data-table',
  imports: [ZdDataTable, ZdPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="docs-stack">
      <div class="scroller" tabindex="0" role="region" aria-label="Sorted components, scrollable">
        <table
          zdDataTable
          [rows]="visible()"
          [columns]="columns"
          [rowKey]="byId"
          [(sort)]="sort"
          (sortChange)="page.set(1)"
        >
          <caption>
            Sorted components
          </caption>
        </table>
      </div>
      <zd-pagination
        label="Component pages"
        [page]="page()"
        [pageSize]="pageSize"
        [total]="items.length"
        (pageChange)="page.set($event)"
      />
    </div>
  `,
  styleUrl: './styles/table-examples.css',
})
export class SortedDataTableComponent {
  protected readonly items = items;
  protected readonly byId = byId;
  protected readonly pageSize = 3;
  protected readonly columns = zdDataTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true, sortable: true },
    group: { header: 'Group', value: item => item.group.name, sortable: true },
  });
  protected readonly page = signal(1);
  protected readonly sort = signal<ZdDataTableSort<'name' | 'group'> | null>({
    column: 'name',
    direction: 'asc',
  });
  private readonly sorted = computed(() => zdSortRows(this.items, this.columns, this.sort()));
  protected readonly visible = computed(() =>
    this.sorted().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize),
  );
}

@Component({
  selector: 'docs-selectable-data-table',
  imports: [ZdDataTable, ZdDataTableExpansion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="docs-stack">
      <div class="scroller" tabindex="0" role="region" aria-label="Your components, scrollable">
        <table
          zdDataTable
          zebra
          [rows]="items"
          [columns]="columns"
          [rowKey]="byId"
          selectable
          [(selected)]="selected"
          expandable
          [(expanded)]="expanded"
          [classes]="{ checkbox: 'checkbox-primary checkbox-sm' }"
        >
          <caption>
            Your components
          </caption>
          <ng-template [zdDataTableExpansion]="columns" let-item>
            {{ item.name }} renders the <code>{{ item.daisyClass }}</code> class.
          </ng-template>
        </table>
      </div>
      <p class="docs-status" role="status">{{ selected().length }} selected</p>
    </div>
  `,
  styleUrl: './styles/table-examples.css',
})
export class SelectableDataTableComponent {
  protected readonly items = items.slice(0, 4);
  protected readonly byId = byId;
  protected readonly selected = signal<readonly string[]>(['alert']);
  protected readonly expanded = signal<readonly string[]>(['button']);
  protected readonly columns = zdDataTableColumns<Item>()({
    name: { header: 'Name', rowHeader: true },
    group: { header: 'Group', value: item => item.group.name },
  });
}
