import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZordonUi } from '@pranxy/zordon-ui';

import {
  ZdDataTable,
  ZdDataTableCell,
  ZdDataTableCellElement,
  type ZdDataTableClasses,
  zdDataTableColumns,
  ZdDataTableEmpty,
  ZdDataTableHeader,
  type ZdDataTableLabels,
  type ZdDataTableRowClick,
  type ZdDataTableSort,
} from './public-api';

interface User {
  readonly id: number;
  readonly name: string;
  readonly admin: boolean;
  readonly city: { readonly name: string };
}

const users: readonly User[] = [
  { id: 1, name: 'Ada', admin: true, city: { name: 'London' } },
  { id: 2, name: 'Grace', admin: false, city: { name: 'New York' } },
];
const defineColumns = (cityHeader: string) =>
  zdDataTableColumns<User>()({
    name: { header: 'Name', rowHeader: true },
    city: {
      header: cityHeader,
      value: user => user.city.name,
      class: 'column',
      headerClass: 'header-only',
      cellClass: user => (user.admin ? 'admin' : null),
    },
    admin: { header: 'Admin', cellClass: 'fixed' },
  });
type ColumnKey = keyof ReturnType<typeof defineColumns>;

/** Rejects `any`, so a template whose binding lost its type fails to compile. */
type Typed<T> = 0 extends 1 & T ? never : T;

const table = (fixture: ComponentFixture<unknown>) =>
  (fixture.nativeElement as HTMLElement).querySelector('table')!;
const texts = (fixture: ComponentFixture<unknown>, selector: string) =>
  [...table(fixture).querySelectorAll(selector)].map(element => element.textContent.trim());
const one = (fixture: ComponentFixture<unknown>, selector: string) =>
  table(fixture).querySelector<HTMLElement>(selector)!;
const classes = (fixture: ComponentFixture<unknown>, selector: string) =>
  [...one(fixture, selector).classList].sort();

@Component({
  imports: [ZdDataTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table
      zdDataTable
      class="consumer"
      size="sm"
      zebra
      [pinCols]="pinCols()"
      [rows]="rows()"
      [columns]="columns()"
      [rowKey]="byId"
      [displayed]="displayed()"
      [rowClass]="rowClass"
      [labels]="labels()"
      [classes]="classes()"
    >
      <tfoot>
        <tr>
          <td>Footer</td>
        </tr>
      </tfoot>
      <caption>
        People
      </caption>
      <colgroup>
        <col />
      </colgroup>
    </table>
  `,
})
class PlainHost {
  readonly cityHeader = signal('City');
  readonly columns = computed(() => defineColumns(this.cityHeader()));
  readonly rows = signal(users);
  readonly displayed = signal<readonly ColumnKey[] | undefined>(undefined);
  readonly pinCols = signal(false);
  readonly labels = signal<Partial<ZdDataTableLabels>>({});
  readonly classes = signal<ZdDataTableClasses>({});
  readonly byId = (user: User) => user.id;
  readonly rowClass = (user: User) => (user.admin ? 'admin-row' : null);
}

@Component({
  imports: [
    ZdDataTable,
    ZdDataTableCell,
    ZdDataTableCellElement,
    ZdDataTableEmpty,
    ZdDataTableHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table zdDataTable [rows]="rows()" [columns]="columns()" [rowKey]="byId">
      <ng-template [zdDataTableHeader]="columns().city" let-column>
        <i>{{ typed(column).header }}</i>
      </ng-template>
      <ng-template
        [zdDataTableCell]="columns().name"
        let-user
        let-name="value"
        let-index="index"
        let-column="column"
      >
        <b>{{ index }} {{ typed(name) }} {{ typed(user).id }} {{ typed(column).key }}</b>
      </ng-template>
      @if (custom()) {
        <ng-template
          [zdDataTableCellElement]="columns().city"
          let-user
          let-city="value"
          let-cellClass="cellClass"
        >
          <td data-own [class]="cellClass">{{ typed(city) }} {{ typed(user).id }}</td>
        </ng-template>
      }
      <ng-template zdDataTableEmpty><em>Nobody yet</em></ng-template>
    </table>
  `,
})
class TemplateHost {
  readonly columns = signal(defineColumns('City'));
  readonly rows = signal(users);
  readonly custom = signal(false);
  readonly byId = (user: User) => user.id;
  readonly typed = <T>(value: Typed<T>): Typed<T> => value;
}

describe('ZdDataTable', () => {
  const create = async <T>(host: new () => T): Promise<ComponentFixture<T>> => {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();
    return fixture;
  };

  it('renders native headers, row headers and values in the consumer table', async () => {
    const fixture = await create(PlainHost);

    expect(texts(fixture, 'thead th[scope="col"]')).toEqual(['Name', 'City', 'Admin']);
    expect(texts(fixture, 'tbody th[scope="row"]')).toEqual(['Ada', 'Grace']);
    expect(texts(fixture, 'tbody td')).toEqual(['London', 'true', 'New York', 'false']);
    expect(table(fixture).hasAttribute('role')).toBe(false);
    expect(table(fixture).className.split(' ').sort()).toEqual([
      'consumer',
      'table',
      'table-sm',
      'table-zebra',
    ]);
  });

  it('puts the caption, column group and footer where HTML expects them', async () => {
    const fixture = await create(PlainHost);

    expect([...table(fixture).children].map(element => element.localName)).toEqual([
      'caption',
      'colgroup',
      'thead',
      'tbody',
      'tfoot',
    ]);
  });

  it('shows the displayed columns in the given order', async () => {
    const fixture = await create(PlainHost);

    fixture.componentInstance.displayed.set(['admin', 'name']);
    await fixture.whenStable();

    expect(texts(fixture, 'thead th')).toEqual(['Admin', 'Name']);
    expect(texts(fixture, 'tbody tr:first-child > *')).toEqual(['true', 'Ada']);

    // Keys read from a URL can match names that every object inherits.
    fixture.componentInstance.displayed.set(['constructor' as ColumnKey, 'name']);
    await fixture.whenStable();
    expect(texts(fixture, 'thead th')).toEqual(['Name']);
  });

  it('keeps the element of each row key when new row objects arrive in another order', async () => {
    const fixture = await create(PlainHost);
    const [ada, grace] = table(fixture).tBodies[0].rows;

    fixture.componentInstance.rows.set(users.map(user => ({ ...user })).reverse());
    await fixture.whenStable();

    const [first, second] = table(fixture).tBodies[0].rows;
    expect(first).toBe(grace);
    expect(second).toBe(ada);
  });

  it('adds column, cell, row and part classes', async () => {
    const fixture = await create(PlainHost);
    fixture.componentInstance.classes.set({ header: 'sr-only', emptyCell: 'text-center' });
    await fixture.whenStable();

    expect(classes(fixture, 'thead')).toEqual(['sr-only']);
    expect(classes(fixture, 'thead th:nth-child(2)')).toEqual(['column', 'header-only']);
    expect(classes(fixture, 'tbody tr:nth-child(1)')).toEqual(['admin-row']);
    expect(classes(fixture, 'tbody tr:nth-child(2)')).toEqual([]);
    expect(classes(fixture, 'tr:nth-child(1) > td:nth-child(2)')).toEqual(['admin', 'column']);
    expect(classes(fixture, 'tr:nth-child(2) > td:nth-child(2)')).toEqual(['column']);
    expect(classes(fixture, 'tr:nth-child(1) > td:nth-child(3)')).toEqual(['fixed']);

    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();
    expect(classes(fixture, 'tbody td')).toEqual(['text-center']);
  });

  it('spans the empty message over every shown column and lets labels replace it', async () => {
    const fixture = await create(PlainHost);
    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();

    expect(texts(fixture, 'tbody td')).toEqual(['No results']);
    expect(one(fixture, 'tbody td').getAttribute('colspan')).toBe('3');

    fixture.componentInstance.labels.set({ empty: 'Sin resultados' });
    fixture.componentInstance.displayed.set(['name']);
    await fixture.whenStable();
    expect(texts(fixture, 'tbody td')).toEqual(['Sin resultados']);
    expect(one(fixture, 'tbody td').getAttribute('colspan')).toBe('1');
  });

  it('marks pinned columns without depending on the daisyUI class prefix', async () => {
    TestBed.configureTestingModule({
      providers: [provideZordonUi({ classPrefixes: { daisyUi: 'du-' } })],
    });
    const fixture = await create(PlainHost);
    expect(table(fixture).hasAttribute('data-zd-pin-cols')).toBe(false);

    fixture.componentInstance.pinCols.set(true);
    await fixture.whenStable();

    expect(table(fixture).classList).toContain('du-table-pin-cols');
    expect(table(fixture).hasAttribute('data-zd-pin-cols')).toBe(true);
    expect(texts(fixture, 'thead th[data-zd-row-header]')).toEqual(['Name']);
  });

  it('renders header, cell and empty templates with their context', async () => {
    const fixture = await create(TemplateHost);

    expect(texts(fixture, 'thead i')).toEqual(['City']);
    expect(texts(fixture, 'tbody th[scope="row"] b')).toEqual(['0 Ada 1 name', '1 Grace 2 name']);

    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();
    expect(texts(fixture, 'tbody td em')).toEqual(['Nobody yet']);
  });

  it('lets a template own the cell element and receive the column classes', async () => {
    const fixture = await create(TemplateHost);
    expect(texts(fixture, 'td[data-own]')).toEqual([]);

    fixture.componentInstance.custom.set(true);
    await fixture.whenStable();

    expect(texts(fixture, 'td[data-own]')).toEqual(['London 1', 'New York 2']);
    expect(classes(fixture, 'td[data-own]')).toEqual(['admin', 'column']);
    expect(texts(fixture, 'tbody tr:first-child > *')).toEqual([
      '0 Ada 1 name',
      'London 1',
      'true',
    ]);
  });

  it('accepts templates when the columns are rebuilt', async () => {
    const fixture = await create(TemplateHost);

    fixture.componentInstance.columns.set(defineColumns('Town'));
    await fixture.whenStable();

    expect(texts(fixture, 'thead th')).toEqual(['Name', 'Town', 'Admin']);
    expect(texts(fixture, 'tbody b')).toHaveLength(2);
  });

  it('skips a column and its templates when the column is not defined', async () => {
    @Component({
      imports: [ZdDataTable, ZdDataTableCell, ZdDataTableHeader],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table
          zdDataTable
          [rows]="rows"
          [columns]="columns()"
          [rowKey]="byId"
          [displayed]="['name', 'edit']"
        >
          <ng-template [zdDataTableHeader]="columns().edit">Actions</ng-template>
          <ng-template [zdDataTableCell]="columns().edit" let-user
            >Edit {{ user.name }}</ng-template
          >
        </table>
      `,
    })
    class ConditionalHost {
      readonly admin = signal(false);
      readonly columns = computed(() =>
        zdDataTableColumns<User>()({
          name: { header: 'Name' },
          ...(this.admin() ? { edit: { header: 'Edit' } } : {}),
        }),
      );
      readonly rows = users;
      readonly byId = (user: User) => user.id;
    }
    const fixture = await create(ConditionalHost);
    expect(texts(fixture, 'th, td')).toEqual(['Name', 'Ada', 'Grace']);

    fixture.componentInstance.admin.set(true);
    await fixture.whenStable();
    expect(texts(fixture, 'th, td')).toEqual([
      'Name',
      'Actions',
      'Ada',
      'Edit Ada',
      'Grace',
      'Edit Grace',
    ]);
  });

  describe('invalid templates', () => {
    const columns = defineColumns('City');
    const imports = [ZdDataTable, ZdDataTableCell, ZdDataTableCellElement, ZdDataTableHeader];
    @Component({
      imports,
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table zdDataTable [rows]="rows" [columns]="columns" [rowKey]="byId">
          @switch (problem()) {
            @case ('headers') {
              <ng-template [zdDataTableHeader]="columns.city">1</ng-template>
              <ng-template [zdDataTableHeader]="columns.city">2</ng-template>
            }
            @case ('cells') {
              <ng-template [zdDataTableCell]="columns.city">1</ng-template>
              <ng-template [zdDataTableCell]="columns.city">2</ng-template>
            }
            @case ('both') {
              <ng-template [zdDataTableCell]="columns.city">1</ng-template>
              <ng-template [zdDataTableCellElement]="columns.city"><td>2</td></ng-template>
            }
            @case ('foreign') {
              <ng-template [zdDataTableCell]="other.city">1</ng-template>
            }
          }
        </table>
      `,
    })
    class InvalidHost {
      readonly problem = signal('');
      readonly columns = columns;
      readonly other = defineColumns('City');
      readonly rows = users;
      readonly byId = (user: User) => user.id;
    }

    it.each([
      ['headers', /one header and one cell template per column; "city" has more/],
      ['cells', /one header and one cell template per column; "city" has more/],
      ['both', /one header and one cell template per column; "city" has more/],
      ['foreign', /the column "city" of another table/],
    ])('rejects %s', (problem, message) => {
      const fixture = TestBed.createComponent(InvalidHost);
      expect(() => fixture.detectChanges()).not.toThrow();

      fixture.componentInstance.problem.set(problem);

      expect(() => fixture.detectChanges()).toThrow(message);
    });
  });

  it('keeps its templates when a test overrides the component metadata', async () => {
    @Component({
      imports: [
        ZdDataTable,
        ZdDataTableCell,
        ZdDataTableCellElement,
        ZdDataTableEmpty,
        ZdDataTableHeader,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table zdDataTable [rows]="rows()" [columns]="columns" [rowKey]="byId">
          <ng-template [zdDataTableHeader]="columns.name"><i>Header</i></ng-template>
          <ng-template [zdDataTableCell]="columns.name"><b>Cell</b></ng-template>
          <ng-template [zdDataTableCellElement]="columns.city"><td data-own>Own</td></ng-template>
          <ng-template zdDataTableEmpty><em>Empty</em></ng-template>
        </table>
      `,
    })
    class OverrideHost {
      readonly columns = defineColumns('City');
      readonly rows = signal<readonly User[]>([users[0]]);
      readonly byId = (user: User) => user.id;
    }
    TestBed.overrideComponent(ZdDataTable, { add: { host: { 'data-custom': 'true' } } });
    const fixture = await create(OverrideHost);

    expect(table(fixture).getAttribute('data-custom')).toBe('true');
    expect(texts(fixture, 'i, b, td[data-own]')).toEqual(['Header', 'Cell', 'Own']);

    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();
    expect(texts(fixture, 'tbody em')).toEqual(['Empty']);
  });

  describe('sorting', () => {
    @Component({
      imports: [ZdDataTable, ZdDataTableHeader],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table
          zdDataTable
          [rows]="rows"
          [columns]="columns"
          [rowKey]="byId"
          [(sort)]="sort"
          [classes]="{ sortButton: 'button-class', sortIndicator: 'indicator-class' }"
        >
          <ng-template [zdDataTableHeader]="columns.city" let-column let-direction="direction">
            <i>{{ typed(column).header }} {{ typed(direction) ?? 'none' }}</i>
          </ng-template>
        </table>
      `,
    })
    class SortHost {
      readonly columns = zdDataTableColumns<User>()({
        name: { header: 'Name', sortable: true },
        city: { header: 'City', value: user => user.city.name, sortable: true },
        admin: { header: 'Admin' },
      });
      readonly rows = [...users].reverse();
      readonly sort = signal<ZdDataTableSort<'name' | 'city' | 'admin'> | null>(null);
      readonly byId = (user: User) => user.id;
      readonly typed = <T>(value: Typed<T>): Typed<T> => value;
    }
    const sortStates = (fixture: ComponentFixture<unknown>) =>
      [...table(fixture).querySelectorAll('thead th')].map(th => th.getAttribute('aria-sort'));
    const indicators = 'th [aria-hidden="true"]';

    it('puts a button only in sortable headers and starts unsorted', async () => {
      const fixture = await create(SortHost);

      expect(texts(fixture, 'thead th > button')).toEqual(['Name', 'City none']);
      expect(one(fixture, 'button').getAttribute('type')).toBe('button');
      expect(classes(fixture, 'button')).toEqual(['button-class', 'zd-data-table-sort']);
      expect(sortStates(fixture)).toEqual([null, null, null]);
      expect(texts(fixture, indicators)).toEqual([]);
    });

    it('starts a column ascending, then flips it, and keeps the button', async () => {
      const fixture = await create(SortHost);
      const { sort } = fixture.componentInstance;
      const [name, city] = table(fixture).querySelectorAll('button');

      name.click();
      await fixture.whenStable();
      expect(sort()).toEqual({ column: 'name', direction: 'asc' });
      expect(sortStates(fixture)).toEqual(['ascending', null, null]);
      expect(texts(fixture, indicators)).toEqual(['▲']);
      expect(classes(fixture, indicators)).toEqual(['indicator-class']);

      name.click();
      await fixture.whenStable();
      expect(sort()).toEqual({ column: 'name', direction: 'desc' });
      expect(sortStates(fixture)).toEqual(['descending', null, null]);
      expect(texts(fixture, indicators)).toEqual(['▼']);

      name.click();
      expect(sort()).toEqual({ column: 'name', direction: 'asc' });

      name.click();
      city.click();
      await fixture.whenStable();
      expect(sort()).toEqual({ column: 'city', direction: 'asc' });
      expect(sortStates(fixture)).toEqual([null, 'ascending', null]);
      expect([...table(fixture).querySelectorAll('button')]).toHaveLength(2);
      expect(name.isConnected && city.isConnected).toBe(true);
    });

    it('passes the direction to header templates', async () => {
      const fixture = await create(SortHost);

      for (const [direction, arrow] of [
        ['asc', '▲'],
        ['desc', '▼'],
      ] as const) {
        fixture.componentInstance.sort.set({ column: 'city', direction });
        await fixture.whenStable();
        expect(texts(fixture, 'thead i')).toEqual([`City ${direction}`]);
        expect(texts(fixture, 'th:nth-child(2) > button > [aria-hidden]')).toEqual([arrow]);
      }

      fixture.componentInstance.sort.set({ column: 'name', direction: 'asc' });
      await fixture.whenStable();
      expect(texts(fixture, 'thead i')).toEqual(['City none']);
    });

    it('shows the state of a sorted column without a built-in button', async () => {
      const fixture = await create(SortHost);

      fixture.componentInstance.sort.set({ column: 'admin', direction: 'desc' });
      await fixture.whenStable();

      expect(sortStates(fixture)).toEqual([null, null, 'descending']);
      expect(texts(fixture, 'th:nth-child(3) > [aria-hidden]')).toEqual(['▼']);
    });

    it('never reorders the rows itself', async () => {
      const fixture = await create(SortHost);

      one(fixture, 'button').click();
      await fixture.whenStable();

      expect(texts(fixture, 'tbody td:first-child')).toEqual(['Grace', 'Ada']);
    });
  });

  it('exposes typed context guards', () => {
    expect(ZdDataTableHeader.ngTemplateContextGuard(null!, {})).toBe(true);
    expect(ZdDataTableCell.ngTemplateContextGuard(null!, {})).toBe(true);
    expect(ZdDataTableCellElement.ngTemplateContextGuard(null!, {})).toBe(true);
  });

  describe('rowClick', () => {
    // The table is inside a dialog and a label, whose own markup must not hide row clicks.
    @Component({
      imports: [ZdDataTable, ZdDataTableCell],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <dialog open>
          <div role="listbox">
            <table
              zdDataTable
              [rows]="rows()"
              [columns]="columns"
              [rowKey]="byId"
              (rowClick)="clicks.push($event)"
            >
              <ng-template [zdDataTableCell]="columns.city">
                <span id="text">text</span>
                <a id="link"><span id="in-link">link</span></a>
                <button type="button" id="button"><span id="in-button">button</span></button>
                <label id="label">label <input id="input" /></label>
                <details><summary id="summary">summary</summary></details>
                <select id="select" aria-label="Select"></select>
                <textarea id="textarea" aria-label="Textarea"></textarea>
                <span role="switch" aria-checked="false" id="role">switch</span>
                <div role="alertdialog" aria-label="Alert"><p id="in-alert">alert</p></div>
                <div role="menu"><span role="menuitem" id="menu-item">item</span></div>
                <div contenteditable="true" id="editable">editable</div>
                <div contenteditable="false" id="not-editable">not editable</div>
                <dialog open><p id="in-dialog">dialog</p></dialog>
                <span id="prevented">prevented</span>
              </ng-template>
              <tfoot>
                <tr>
                  <td id="footer">Footer</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </dialog>
      `,
    })
    class ClickHost {
      readonly columns = defineColumns('City');
      readonly rows = signal<readonly User[]>([users[0]]);
      readonly clicks: ZdDataTableRowClick<User>[] = [];
      readonly byId = (user: User) => user.id;
    }
    const click = (fixture: ComponentFixture<unknown>, selector: string) =>
      one(fixture, selector).dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      );

    it('emits the row and event for clicks on its text and cells', async () => {
      const fixture = await create(ClickHost);
      const { clicks } = fixture.componentInstance;

      for (const target of ['#text', '#not-editable', 'tbody th', 'tbody tr'])
        click(fixture, target);

      expect(clicks).toHaveLength(4);
      expect(clicks[0].row).toBe(users[0]);
      expect(clicks[0].event.target).toBe(one(fixture, '#text'));
    });

    it.each([
      '#link',
      '#in-link',
      '#button',
      '#in-button',
      '#label',
      '#input',
      '#summary',
      '#select',
      '#textarea',
      '#role',
      '#in-alert',
      '#menu-item',
      '#editable',
      '#in-dialog',
      '#prevented',
      '#footer',
      'thead th',
    ])('ignores a click on %s', async selector => {
      const fixture = await create(ClickHost);
      one(fixture, '#prevented').addEventListener('click', event => event.preventDefault());

      click(fixture, selector);

      expect(fixture.componentInstance.clicks).toEqual([]);
    });

    it('ignores a click on a button that replaces its own content', async () => {
      const fixture = await create(ClickHost);
      const icon = one(fixture, '#in-button');
      one(fixture, '#button').addEventListener('click', () => icon.remove());

      icon.click();

      expect(icon.isConnected).toBe(false);
      expect(fixture.componentInstance.clicks).toEqual([]);
    });

    it('ignores the empty row', async () => {
      const fixture = await create(ClickHost);
      fixture.componentInstance.rows.set([]);
      await fixture.whenStable();

      click(fixture, 'tbody td');

      expect(fixture.componentInstance.clicks).toEqual([]);
    });
  });
});
