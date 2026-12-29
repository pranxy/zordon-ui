import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  inject,
  input,
  model,
  output,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { ZdTable } from '@pranxy/zordon-ui/table';

import { findColumn, type ZdDataTableColumn } from './columns';
import type { ZdDataTableSort } from './sort-rows';

/** Values a header template receives. */
export interface ZdDataTableHeaderContext<Row, Value> {
  readonly $implicit: ZdDataTableColumn<Row, Value>;
  /** The direction the table is sorted in by this column, or `null`. */
  readonly direction: ZdDataTableSort['direction'] | null;
}

/** Values a cell template receives. */
export interface ZdDataTableCellContext<Row, Value> {
  readonly $implicit: Row;
  readonly value: Value;
  /** Position of the row in `rows`, from zero. */
  readonly index: number;
  readonly column: ZdDataTableColumn<Row, Value>;
}

/** Values a cell-element template receives. */
export interface ZdDataTableCellElementContext<Row, Value> extends ZdDataTableCellContext<
  Row,
  Value
> {
  /** The column's `class` and `cellClass` for this row. Bind it to the cell element. */
  readonly cellClass: string;
}

/**
 * Content of a column's header cell. In a `sortable` column it is placed inside the sort button, so it
 * must not contain controls.
 */
@Directive({ selector: 'ng-template[zdDataTableHeader]' })
export class ZdDataTableHeader<Row, Value> {
  readonly column = input.required<ZdDataTableColumn<Row, Value> | undefined>({
    alias: 'zdDataTableHeader',
  });
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  static ngTemplateContextGuard<Row, Value>(
    _directive: ZdDataTableHeader<Row, Value>,
    context: unknown,
  ): context is ZdDataTableHeaderContext<Row, Value> {
    void context; // Only the type predicate matters.
    return true;
  }
}

/** Content of a column's body cells. The table renders the cell element. */
@Directive({ selector: 'ng-template[zdDataTableCell]' })
export class ZdDataTableCell<Row, Value> {
  readonly column = input.required<ZdDataTableColumn<Row, Value> | undefined>({
    alias: 'zdDataTableCell',
  });
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  static ngTemplateContextGuard<Row, Value>(
    _directive: ZdDataTableCell<Row, Value>,
    context: unknown,
  ): context is ZdDataTableCellContext<Row, Value> {
    void context; // Only the type predicate matters.
    return true;
  }
}

/**
 * The whole body cell of a column. The template renders one `<td>`, or `<th scope="row">` for the
 * `rowHeader` column, and binds `cellClass` to it.
 */
@Directive({ selector: 'ng-template[zdDataTableCellElement]' })
export class ZdDataTableCellElement<Row, Value> {
  readonly column = input.required<ZdDataTableColumn<Row, Value> | undefined>({
    alias: 'zdDataTableCellElement',
  });
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  static ngTemplateContextGuard<Row, Value>(
    _directive: ZdDataTableCellElement<Row, Value>,
    context: unknown,
  ): context is ZdDataTableCellElementContext<Row, Value> {
    void context; // Only the type predicate matters.
    return true;
  }
}

/** Content shown when there are no rows. */
@Directive({ selector: 'ng-template[zdDataTableEmpty]' })
export class ZdDataTableEmpty {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Text the table renders itself. */
export interface ZdDataTableLabels {
  /** Shown when there are no rows and no `zdDataTableEmpty` template. */
  readonly empty: string;
}

/** Classes added to the parts the table renders itself. */
export interface ZdDataTableClasses {
  /** The `<thead>`. */
  readonly header?: string;
  /** The button in the header of a `sortable` column. */
  readonly sortButton?: string;
  /** The arrow beside the header the table is sorted by. */
  readonly sortIndicator?: string;
  /** The cell shown when there are no rows. */
  readonly emptyCell?: string;
}

/** A click on a data row. */
export interface ZdDataTableRowClick<Row> {
  readonly row: Row;
  readonly event: MouseEvent;
}

const defaultLabels: ZdDataTableLabels = { empty: 'No results' };

/** Content that handles its own clicks, so a click in it is not a click on the row. */
const interactiveContent = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  'dialog',
  '[contenteditable]:not([contenteditable="false"])',
  ...[
    'alertdialog',
    'button',
    'checkbox',
    'combobox',
    'dialog',
    'link',
    'listbox',
    'menu',
    'menuitem',
    'menuitemcheckbox',
    'menuitemradio',
    'option',
    'radio',
    'searchbox',
    'slider',
    'spinbutton',
    'switch',
    'tab',
    'textbox',
    'treeitem',
  ].map(role => `[role="${role}"]`),
].join();

/** Renders rows from typed columns on a native table. The owner sorts, filters and pages the rows. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- Keep the consumer's native table as the host.
  selector: 'table[zdDataTable]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './data-table.css',
  hostDirectives: [{ directive: ZdTable, inputs: ['size', 'zebra', 'pinRows', 'pinCols'] }],
  host: { '[attr.data-zd-pin-cols]': 'pinned() ? "" : null' },
  template: `
    <ng-content select="caption" />
    <ng-content select="colgroup" />
    <thead [class]="classes().header">
      <tr>
        @for (column of shownColumns(); track column.key) {
          <th
            scope="col"
            [class]="joinClasses(column.class, column.headerClass)"
            [attr.data-zd-row-header]="column.rowHeader ? '' : null"
            [attr.aria-sort]="ariaSort(column.key)"
          >
            @if (column.sortable) {
              <button
                type="button"
                [class]="joinClasses('zd-data-table-sort', classes().sortButton)"
                (click)="toggleSort(column.key)"
              >
                <ng-container
                  [ngTemplateOutlet]="headerContent"
                  [ngTemplateOutletContext]="{ $implicit: column }"
                />
              </button>
            } @else {
              <ng-container
                [ngTemplateOutlet]="headerContent"
                [ngTemplateOutletContext]="{ $implicit: column }"
              />
            }
          </th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows(); track rowKey()(row); let index = $index) {
        <tr #element [class]="rowClass()?.(row)" (click)="clickRow($event, element, row)">
          @for (column of shownColumns(); track column.key) {
            @if (elementTemplates().get(column.key); as template) {
              <ng-container
                [ngTemplateOutlet]="template"
                [ngTemplateOutletContext]="cellContext(column, row, index)"
              />
            } @else if (column.rowHeader) {
              <th scope="row" [class]="cellClass(column, row)">
                <ng-container
                  [ngTemplateOutlet]="cellTemplates().get(column.key) ?? text"
                  [ngTemplateOutletContext]="cellContext(column, row, index)"
                />
              </th>
            } @else {
              <td [class]="cellClass(column, row)">
                <ng-container
                  [ngTemplateOutlet]="cellTemplates().get(column.key) ?? text"
                  [ngTemplateOutletContext]="cellContext(column, row, index)"
                />
              </td>
            }
          }
        </tr>
      } @empty {
        <tr>
          <td [class]="classes().emptyCell" [attr.colspan]="shownColumns().length">
            @if (empty(); as empty) {
              <ng-container [ngTemplateOutlet]="empty.template" />
            } @else {
              {{ emptyLabel() }}
            }
          </td>
        </tr>
      }
    </tbody>
    <ng-content select="tfoot" />
    <ng-template #headerContent let-column>
      @if (headerTemplates().get(column.key); as template) {
        <ng-container
          [ngTemplateOutlet]="template"
          [ngTemplateOutletContext]="{ $implicit: column, direction: direction(column.key) }"
        />
      } @else {
        {{ column.header }}
      }
      @if (direction(column.key); as direction) {
        <span aria-hidden="true" [class]="classes().sortIndicator">{{
          direction === 'asc' ? ' ▲' : ' ▼'
        }}</span>
      }
    </ng-template>
    <ng-template #text let-value="value">{{ value }}</ng-template>
  `,
})
export class ZdDataTable<
  Row,
  Key extends string | number,
  Columns extends Readonly<Record<string, ZdDataTableColumn<Row> | undefined>>,
> {
  /** Rows to show, already sorted, filtered and paged. */
  readonly rows = input.required<readonly Row[]>();
  /** Columns created by `zdDataTableColumns`. */
  readonly columns = input.required<Columns>();
  /** Returns a key that identifies a row and is unique among `rows`. */
  readonly rowKey = input.required<(row: Row) => Key>();
  /** Keys of the columns to show, in order. Shows every column when omitted. */
  readonly displayed = input<readonly (keyof Columns & string)[]>();
  /** Returns classes for a row. */
  readonly rowClass = input<(row: Row) => string | null | undefined>();
  /**
   * The sorted column and direction. The table only shows and changes this state; sort `rows` to
   * match, for example with `zdSortRows`.
   */
  readonly sort = model<ZdDataTableSort<keyof Columns & string> | null>(null);
  /** Replaces the default English text. */
  readonly labels = input<Partial<ZdDataTableLabels>>({});
  /** Classes for the parts the table renders itself. */
  readonly classes = input<ZdDataTableClasses>({});
  /**
   * Emits when a data row is clicked outside its interactive content. It is a pointer shortcut, so
   * offer the same action through a link or button in the row.
   */
  readonly rowClick = output<ZdDataTableRowClick<Row>>();

  protected readonly pinned = inject(ZdTable).pinCols;
  protected readonly empty = contentChild(ZdDataTableEmpty);
  protected readonly emptyLabel = computed(() => this.labels().empty ?? defaultLabels.empty);
  /** A column that is only defined conditionally can be missing, so its key is skipped. */
  protected readonly shownColumns = computed(() => {
    const columns = this.columns();
    return (this.displayed() ?? Object.keys(columns)).flatMap(
      key => findColumn(columns, key) ?? [],
    );
  });

  private readonly headers = contentChildren(ZdDataTableHeader);
  private readonly cells = contentChildren(ZdDataTableCell);
  private readonly cellElements = contentChildren(ZdDataTableCellElement);
  protected readonly headerTemplates = computed(() => this.templatesByColumn(this.headers()));
  protected readonly cellTemplates = computed(() => this.templatesByColumn(this.cells()));
  protected readonly elementTemplates = computed(() => {
    const templates = this.templatesByColumn(this.cellElements());
    for (const key of templates.keys())
      if (this.cellTemplates().has(key)) throw duplicateTemplate(key);
    return templates;
  });

  protected direction(key: string): ZdDataTableSort['direction'] | null {
    const sort = this.sort();
    return sort?.column === key ? sort.direction : null;
  }

  protected ariaSort(key: string): 'ascending' | 'descending' | null {
    const direction = this.direction(key);
    return direction && (direction === 'asc' ? 'ascending' : 'descending');
  }

  protected toggleSort(column: keyof Columns & string): void {
    this.sort.set({ column, direction: this.direction(column) === 'asc' ? 'desc' : 'asc' });
  }

  protected joinClasses(...classes: readonly (string | null | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
  }

  protected cellClass(column: ZdDataTableColumn<Row>, row: Row): string {
    const { cellClass } = column;
    return this.joinClasses(
      column.class,
      typeof cellClass === 'function' ? cellClass(row) : cellClass,
    );
  }

  protected cellContext(column: ZdDataTableColumn<Row>, row: Row, index: number): unknown {
    return {
      $implicit: row,
      value: column.value(row),
      index,
      column,
      cellClass: this.cellClass(column, row),
    };
  }

  protected clickRow(event: MouseEvent, element: HTMLElement, row: Row): void {
    // A target that already left the row belonged to a control that re-rendered on this click.
    if (event.defaultPrevented || !element.contains(event.target as Node)) return;
    // Stop at the row: the table itself can be inside a dialog or a label.
    for (
      let target = event.target as Element | null;
      target && target !== element;
      target = target.parentElement
    )
      if (target.matches(interactiveContent)) return;
    this.rowClick.emit({ row, event });
  }

  private templatesByColumn(
    parts: readonly {
      column(): { readonly key: string } | undefined;
      readonly template: TemplateRef<unknown>;
    }[],
  ): ReadonlyMap<string, TemplateRef<unknown>> {
    const templates = new Map<string, TemplateRef<unknown>>();
    for (const part of parts) {
      const column = part.column();
      if (!column) continue;
      if (this.columns()[column.key] !== column)
        throw new RangeError(
          `Zordon UI Data Table received a template for the column "${column.key}" of another table. Bind a column from the table's own columns.`,
        );
      if (templates.has(column.key)) throw duplicateTemplate(column.key);
      templates.set(column.key, part.template);
    }
    return templates;
  }
}

function duplicateTemplate(key: string): RangeError {
  return new RangeError(
    `Zordon UI Data Table allows one header and one cell template per column; "${key}" has more.`,
  );
}
