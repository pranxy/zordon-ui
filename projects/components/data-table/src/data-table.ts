import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  type ElementRef,
  inject,
  Injector,
  input,
  model,
  signal,
  TemplateRef,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { ZdCheckbox } from '@pranxy/zordon-ui/checkbox';
import { ZdTable } from '@pranxy/zordon-ui/table';
import { defer, Subject } from 'rxjs';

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

/** Values an expansion template receives. */
export interface ZdDataTableExpansionContext<Row> {
  readonly $implicit: Row;
  /** Position of the row in `rows`, from zero. */
  readonly index: number;
}

/** Content of the full-width row below an expanded row. Bind the table's columns to type the row. */
@Directive({ selector: 'ng-template[zdDataTableExpansion]' })
export class ZdDataTableExpansion<Row> {
  readonly columns = input.required<Readonly<Record<string, ZdDataTableColumn<Row> | undefined>>>({
    alias: 'zdDataTableExpansion',
  });
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  static ngTemplateContextGuard<Row>(
    _directive: ZdDataTableExpansion<Row>,
    context: unknown,
  ): context is ZdDataTableExpansionContext<Row> {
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
  /** Names the checkbox that selects every row in `rows`. */
  readonly selectAll: string;
  /** Names the checkbox of a row. */
  readonly selectRow: (rowName: string) => string;
  /** Names the header cell above the expand buttons, for screen readers only. */
  readonly expandHeader: string;
  /** Names the expand button of a row. The button announces its open or closed state itself. */
  readonly expandRow: (rowName: string) => string;
  /** Names a row that has no text or number in a `rowHeader` column, from its position in `rows`. */
  readonly rowName: (position: number) => string;
}

/** Classes added to the parts the table renders itself. */
export interface ZdDataTableClasses {
  /** The `<thead>`. */
  readonly header?: string;
  /** The button in the header of a `sortable` column. */
  readonly sortButton?: string;
  /** The arrow beside the header the table is sorted by. */
  readonly sortIndicator?: string;
  /**
   * The header and body cells that hold the checkboxes and expand buttons. They are as narrow as their
   * control; set another width with an important utility, such as `w-16!`.
   */
  readonly controlCell?: string;
  /** The selection checkboxes. */
  readonly checkbox?: string;
  /** The expand buttons. */
  readonly toggle?: string;
  /** The row that holds the expansion content. */
  readonly expansionRow?: string;
  /** The cell that holds the expansion content. */
  readonly expansionCell?: string;
  /** The cell shown when there are no rows. */
  readonly emptyCell?: string;
}

/** A click on a data row. */
export interface ZdDataTableRowClick<Row> {
  readonly row: Row;
  readonly event: MouseEvent;
}

const defaultLabels: ZdDataTableLabels = {
  empty: 'No results',
  selectAll: 'Select all rows',
  selectRow: rowName => `Select ${rowName}`,
  expandHeader: 'Details',
  expandRow: rowName => `Details of ${rowName}`,
  rowName: position => `row ${position}`,
};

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
  imports: [NgTemplateOutlet, ZdCheckbox],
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
        @if (selectable()) {
          <th scope="col" [class]="joinClasses('zd-data-table-control', classes().controlCell)">
            <input
              #box
              type="checkbox"
              zdCheckbox
              [class]="classes().checkbox"
              [checked]="allSelected()"
              [indeterminate]="someSelected()"
              [disabled]="!selectableKeys().length"
              [attr.aria-label]="text().selectAll"
              (change)="toggleAll(box)"
            />
          </th>
        }
        @if (expandable()) {
          <th scope="col" [class]="joinClasses('zd-data-table-control', classes().controlCell)">
            <span class="zd-data-table-name">{{ text().expandHeader }}</span>
          </th>
        }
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
    <!-- Screen readers call an element with a click listener clickable. So listen only when rowClick is
    used, and once for all rows instead of on each row. -->
    @if (listensForRowClick()) {
      <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -- A pointer shortcut. -->
      <tbody #body (click)="clickBody($event, body)">
        <ng-container [ngTemplateOutlet]="bodyRows" />
      </tbody>
    } @else {
      <tbody>
        <ng-container [ngTemplateOutlet]="bodyRows" />
      </tbody>
    }
    <ng-content select="tfoot" />
    <ng-template #bodyRows>
      @let expansionContent = expansionTemplate();
      @for (row of rows(); track rowKey()(row); let index = $index) {
        @let key = rowKey()(row);
        @let open = expandedKeys().has(key);
        <tr
          #element
          [class]="rowClass()?.(row)"
          [attr.data-selected]="selectedKeys().has(key) ? '' : null"
          [attr.data-expanded]="open ? '' : null"
        >
          @if (selectable()) {
            <td [class]="joinClasses('zd-data-table-control', classes().controlCell)">
              <input
                #box
                type="checkbox"
                zdCheckbox
                [class]="classes().checkbox"
                [checked]="selectedKeys().has(key)"
                [disabled]="!(rowSelectable()?.(row) ?? true)"
                [attr.aria-label]="text().selectRow(rowName(row, index))"
                (change)="toggleSelected(box, key)"
              />
            </td>
          }
          @if (expandable()) {
            <td [class]="joinClasses('zd-data-table-control', classes().controlCell)">
              @if (rowExpandable()?.(row) ?? true) {
                <button
                  type="button"
                  [class]="joinClasses('zd-data-table-toggle', classes().toggle)"
                  [attr.aria-expanded]="open"
                  [attr.aria-label]="text().expandRow(rowName(row, index))"
                  (click)="toggleExpanded(key)"
                >
                  <span aria-hidden="true">{{ open ? '−' : '+' }}</span>
                </button>
              }
            </td>
          }
          @for (column of shownColumns(); track column.key) {
            @if (elementTemplates().get(column.key); as template) {
              <ng-container
                [ngTemplateOutlet]="template"
                [ngTemplateOutletContext]="cellContext(column, row, index)"
              />
            } @else if (column.rowHeader) {
              <th scope="row" [class]="cellClass(column, row)">
                <ng-container
                  [ngTemplateOutlet]="cellTemplates().get(column.key) ?? plain"
                  [ngTemplateOutletContext]="cellContext(column, row, index)"
                />
              </th>
            } @else {
              <td [class]="cellClass(column, row)">
                <ng-container
                  [ngTemplateOutlet]="cellTemplates().get(column.key) ?? plain"
                  [ngTemplateOutletContext]="cellContext(column, row, index)"
                />
              </td>
            }
          }
        </tr>
        @if (open && expansionContent) {
          <!-- Two extra rows keep daisyUI's even and odd stripes in step. -->
          <tr hidden></tr>
          <tr [class]="classes().expansionRow">
            <td [class]="classes().expansionCell" [attr.colspan]="columnCount()">
              <ng-container
                [ngTemplateOutlet]="expansionContent"
                [ngTemplateOutletContext]="{ $implicit: row, index }"
              />
            </td>
          </tr>
        }
      } @empty {
        <tr>
          <td [class]="classes().emptyCell" [attr.colspan]="columnCount()">
            @if (empty(); as empty) {
              <ng-container [ngTemplateOutlet]="empty.template" />
            } @else {
              {{ text().empty }}
            }
          </td>
        </tr>
      }
    </ng-template>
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
    <ng-template #plain let-value="value">{{ value }}</ng-template>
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
  /** Adds a column of checkboxes. `selected` also works without it. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Returns whether the checkbox of a row can be used. Select-all skips the other rows. */
  readonly rowSelectable = input<(row: Row) => boolean>();
  /**
   * Keys of the selected rows. Keys that are not in `rows`, such as other pages, are kept. To refuse or
   * limit a change, set a new array; ignoring the event leaves the change in the table.
   */
  readonly selected = model<readonly Key[]>([]);
  /** Adds a column of buttons that show and hide the `zdDataTableExpansion` template. */
  readonly expandable = input(false, { transform: booleanAttribute });
  /** Returns whether a row gets an expand button. */
  readonly rowExpandable = input<(row: Row) => boolean>();
  /** Keys of the expanded rows. Works without `expandable`. Refuse a change as with `selected`. */
  readonly expanded = model<readonly Key[]>([]);
  /** Replaces the default English text. */
  readonly labels = input<Partial<ZdDataTableLabels>>({});
  /** Classes for the parts the table renders itself. */
  readonly classes = input<ZdDataTableClasses>({});
  /**
   * Emits when a data row is clicked outside its interactive content. It is a pointer shortcut, so
   * offer the same action through a link or button in the row. Bind it in the template: subscribing in
   * code after the first render draws the rows again.
   */
  readonly rowClick = outputFromObservable(
    // Runs when the owner binds or subscribes to the output.
    defer(() => {
      this.listensForRowClick.set(true);
      return this.rowClicks;
    }),
  );

  private readonly injector = inject(Injector);
  private readonly rowClicks = new Subject<ZdDataTableRowClick<Row>>();
  private readonly rowElements = viewChildren<ElementRef<HTMLElement>>('element');
  protected readonly listensForRowClick = signal(false);
  protected readonly pinned = inject(ZdTable).pinCols;
  // Only direct content, so the templates of a table inside a cell stay with that table.
  protected readonly empty = contentChild(ZdDataTableEmpty, { descendants: false });
  protected readonly text = computed<ZdDataTableLabels>(() => ({
    ...defaultLabels,
    // An undefined label keeps its default.
    ...Object.fromEntries(Object.entries(this.labels()).filter(([, label]) => label !== undefined)),
  }));
  /** A column that is only defined conditionally can be missing, so its key is skipped. */
  protected readonly shownColumns = computed(() => {
    const columns = this.columns();
    return (this.displayed() ?? Object.keys(columns)).flatMap(
      key => findColumn(columns, key) ?? [],
    );
  });

  protected readonly columnCount = computed(
    () => this.shownColumns().length + Number(this.selectable()) + Number(this.expandable()),
  );

  protected readonly selectedKeys = computed(() => new Set(this.selected()));
  protected readonly expandedKeys = computed(() => new Set(this.expanded()));
  protected readonly selectableKeys = computed(() =>
    this.rows()
      .filter(row => this.rowSelectable()?.(row) ?? true)
      .map(row => this.rowKey()(row)),
  );
  protected readonly allSelected = computed(
    () =>
      this.selectableKeys().length > 0 &&
      this.selectableKeys().every(key => this.selectedKeys().has(key)),
  );
  protected readonly someSelected = computed(
    () => !this.allSelected() && this.selectableKeys().some(key => this.selectedKeys().has(key)),
  );

  private readonly rowHeader = computed(() =>
    Object.values(this.columns()).find(column => column?.rowHeader),
  );
  private readonly expansion = contentChild(ZdDataTableExpansion, { descendants: false });
  protected readonly expansionTemplate = computed(() => {
    const expansion = this.expansion();
    if (expansion)
      for (const column of Object.values(expansion.columns())) if (column) this.assertOwn(column);
    return expansion?.template;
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

  protected toggleAll(box: HTMLInputElement): void {
    const keys = new Set(this.selectableKeys());
    const selected = this.selected();
    this.syncAfterRender(box, this.allSelected, this.someSelected);
    this.selected.set(
      this.allSelected()
        ? selected.filter(key => !keys.has(key))
        : [...new Set([...selected, ...keys])],
    );
  }

  protected toggleSelected(box: HTMLInputElement, key: Key): void {
    this.syncAfterRender(box, () => this.selectedKeys().has(key));
    this.selected.set(this.toggled(this.selected(), key));
  }

  protected toggleExpanded(key: Key): void {
    this.expanded.set(this.toggled(this.expanded(), key));
  }

  /**
   * The browser changes a clicked checkbox itself. When the owner answers with the old selection, the
   * bound state stays the same and Angular writes nothing, so put the checkbox back. Call it before
   * changing the selection, because the owner can remove the table in response.
   */
  private syncAfterRender(
    box: HTMLInputElement,
    checked: () => boolean,
    mixed: () => boolean = () => false,
  ): void {
    afterNextRender(
      {
        write: () => {
          box.checked = checked();
          box.indeterminate = mixed();
        },
      },
      { injector: this.injector },
    );
  }

  private toggled(keys: readonly Key[], key: Key): readonly Key[] {
    return keys.includes(key) ? keys.filter(other => other !== key) : [...keys, key];
  }

  protected rowName(row: Row, index: number): string {
    const name = this.rowHeader()?.value(row);
    return (typeof name === 'string' && name.trim()) || typeof name === 'number'
      ? String(name)
      : this.text().rowName(index + 1);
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

  protected clickBody(event: MouseEvent, body: HTMLElement): void {
    if (event.defaultPrevented) return;
    let target = event.target as Element | null;
    // Stop at the row: the table itself can be inside a dialog or a label. A target that already left
    // the row belonged to a control that re-rendered on this click, so it never reaches the body.
    while (target && target.parentElement !== body) {
      if (target.matches(interactiveContent)) return;
      target = target.parentElement;
    }
    const index = this.rowElements().findIndex(({ nativeElement }) => nativeElement === target);
    if (index >= 0) this.rowClicks.next({ row: this.rows()[index], event });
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
      this.assertOwn(column);
      if (templates.has(column.key)) throw duplicateTemplate(column.key);
      templates.set(column.key, part.template);
    }
    return templates;
  }

  private assertOwn(column: { readonly key: string }): void {
    if (this.columns()[column.key] !== column)
      throw new RangeError(
        `Zordon UI Data Table received a template for the column "${column.key}" of another table. Bind the table's own columns.`,
      );
  }
}

function duplicateTemplate(key: string): RangeError {
  return new RangeError(
    `Zordon UI Data Table allows one header and one cell template per column; "${key}" has more.`,
  );
}
