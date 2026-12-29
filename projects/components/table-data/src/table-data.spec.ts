import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  ErrorHandler,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZordonUi } from '@pranxy/zordon-ui';
import { ZdTable } from '@pranxy/zordon-ui/table';

import {
  ZdTableCellContent,
  ZdTableCellElement,
  type ZdTableClasses,
  ZdTableData,
  zdTableColumns,
  ZdTableEmpty,
  ZdTableExpansion,
  ZdTableHeaderContent,
  zdTableImports,
  type ZdTableLabels,
  type ZdTableRowClick,
  type ZdTableSort,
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
  zdTableColumns<User>()({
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
  imports: [ZdTableData],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table
      zdTable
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
  readonly labels = signal<Partial<ZdTableLabels>>({});
  readonly classes = signal<ZdTableClasses>({});
  readonly byId = (user: User) => user.id;
  readonly rowClass = (user: User) => (user.admin ? 'admin-row' : null);
}

@Component({
  imports: [
    ZdTableData,
    ZdTableCellContent,
    ZdTableCellElement,
    ZdTableEmpty,
    ZdTableHeaderContent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table zdTable [rows]="rows()" [columns]="columns()" [rowKey]="byId">
      <ng-template [zdTableHeaderContent]="columns().city" let-column>
        <i>{{ typed(column).header }}</i>
      </ng-template>
      <ng-template
        [zdTableCellContent]="columns().name"
        let-user
        let-name="value"
        let-index="index"
        let-column="column"
      >
        <b>{{ index }} {{ typed(name) }} {{ typed(user).id }} {{ typed(column).key }}</b>
      </ng-template>
      @if (custom()) {
        <ng-template
          [zdTableCellElement]="columns().city"
          let-user
          let-city="value"
          let-cellClass="cellClass"
        >
          <td data-own [class]="cellClass">{{ typed(city) }} {{ typed(user).id }}</td>
        </ng-template>
      }
      <ng-template zdTableEmpty><em>Nobody yet</em></ng-template>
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

describe('ZdTableData', () => {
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

    fixture.componentInstance.labels.set({ empty: undefined });
    await fixture.whenStable();
    expect(texts(fixture, 'tbody td')).toEqual(['No results']);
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
      imports: [ZdTableData, ZdTableCellContent, ZdTableHeaderContent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table
          zdTable
          [rows]="rows"
          [columns]="columns()"
          [rowKey]="byId"
          [displayed]="['name', 'edit']"
        >
          <ng-template [zdTableHeaderContent]="columns().edit">Actions</ng-template>
          <ng-template [zdTableCellContent]="columns().edit" let-user
            >Edit {{ user.name }}</ng-template
          >
        </table>
      `,
    })
    class ConditionalHost {
      readonly admin = signal(false);
      readonly columns = computed(() =>
        zdTableColumns<User>()({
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
    const imports = [ZdTableData, ZdTableCellContent, ZdTableCellElement, ZdTableHeaderContent];
    @Component({
      imports,
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table zdTable [rows]="rows" [columns]="columns" [rowKey]="byId">
          @switch (problem()) {
            @case ('headers') {
              <ng-template [zdTableHeaderContent]="columns.city">1</ng-template>
              <ng-template [zdTableHeaderContent]="columns.city">2</ng-template>
            }
            @case ('cells') {
              <ng-template [zdTableCellContent]="columns.city">1</ng-template>
              <ng-template [zdTableCellContent]="columns.city">2</ng-template>
            }
            @case ('both') {
              <ng-template [zdTableCellContent]="columns.city">1</ng-template>
              <ng-template [zdTableCellElement]="columns.city"><td>2</td></ng-template>
            }
            @case ('foreign') {
              <ng-template [zdTableCellContent]="other.city">1</ng-template>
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
        ZdTableData,
        ZdTableCellContent,
        ZdTableCellElement,
        ZdTableEmpty,
        ZdTableExpansion,
        ZdTableHeaderContent,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table zdTable [rows]="rows()" [columns]="columns" [rowKey]="byId" [expanded]="[1]">
          <ng-template [zdTableExpansion]="columns"><u>More</u></ng-template>
          <ng-template [zdTableHeaderContent]="columns.name"><i>Header</i></ng-template>
          <ng-template [zdTableCellContent]="columns.name"><b>Cell</b></ng-template>
          <ng-template [zdTableCellElement]="columns.city"><td data-own>Own</td></ng-template>
          <ng-template zdTableEmpty><em>Empty</em></ng-template>
        </table>
      `,
    })
    class OverrideHost {
      readonly columns = defineColumns('City');
      readonly rows = signal<readonly User[]>([users[0]]);
      readonly byId = (user: User) => user.id;
    }
    TestBed.overrideComponent(ZdTableData, { add: { host: { 'data-custom': 'true' } } });
    const fixture = await create(OverrideHost);

    expect(table(fixture).getAttribute('data-custom')).toBe('true');
    expect(texts(fixture, 'i, b, td[data-own], u')).toEqual(['Header', 'Cell', 'Own', 'More']);

    fixture.componentInstance.rows.set([]);
    await fixture.whenStable();
    expect(texts(fixture, 'tbody em')).toEqual(['Empty']);
  });

  describe('sorting', () => {
    @Component({
      imports: [ZdTableData, ZdTableHeaderContent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table
          zdTable
          [rows]="rows"
          [columns]="columns"
          [rowKey]="byId"
          [(sort)]="sort"
          [classes]="{ sortButton: 'button-class', sortIndicator: 'indicator-class' }"
        >
          <ng-template [zdTableHeaderContent]="columns.city" let-column let-direction="direction">
            <i>{{ typed(column).header }} {{ typed(direction) ?? 'none' }}</i>
          </ng-template>
        </table>
      `,
    })
    class SortHost {
      readonly columns = zdTableColumns<User>()({
        name: { header: 'Name', sortable: true },
        city: { header: 'City', value: user => user.city.name, sortable: true },
        admin: { header: 'Admin' },
      });
      readonly rows = [...users].reverse();
      readonly sort = signal<ZdTableSort<'name' | 'city' | 'admin'> | null>(null);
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
      expect(classes(fixture, 'button')).toEqual(['button-class', 'zd-table-sort']);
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

  describe('selection and expansion', () => {
    @Component({
      imports: [ZdTableData, ZdTableExpansion],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <table
          zdTable
          [rows]="rows()"
          [columns]="columns()"
          [displayed]="displayed()"
          [rowKey]="byId"
          [selectable]="selectable()"
          [rowSelectable]="rowSelectable()"
          [selected]="selected()"
          (selectedChange)="selected.set(accept($event))"
          [expandable]="expandable()"
          [rowExpandable]="rowExpandable()"
          [(expanded)]="expanded"
          [labels]="labels()"
          [classes]="{
            controlCell: 'control-class',
            checkbox: 'checkbox-class',
            toggle: 'toggle-class',
            expansionRow: 'row-class',
            expansionCell: 'cell-class',
          }"
          (rowClick)="clicks.push($event.row)"
        >
          @if (hasExpansion()) {
            <ng-template [zdTableExpansion]="expansionColumns()" let-user let-index="index">
              <p>{{ typed(index) }} {{ typed(user).city.name }}</p>
            </ng-template>
          }
        </table>
      `,
    })
    class ControlHost {
      readonly columns = signal(defineColumns('City'));
      readonly expansionColumns = signal<Partial<ReturnType<typeof defineColumns>>>(this.columns());
      readonly rows = signal<readonly User[]>([
        ...users,
        { id: 3, name: ' ', admin: false, city: { name: 'Paris' } },
      ]);
      readonly displayed = signal<readonly ColumnKey[] | undefined>(undefined);
      readonly hasExpansion = signal(true);
      readonly selectable = signal(true);
      readonly expandable = signal(true);
      readonly rowSelectable = signal<((user: User) => boolean) | undefined>(undefined);
      readonly rowExpandable = signal<((user: User) => boolean) | undefined>(undefined);
      readonly selected = signal<readonly number[]>([]);
      readonly expanded = signal<readonly number[]>([]);
      readonly labels = signal<Partial<ZdTableLabels>>({});
      readonly clicks: User[] = [];
      accept = (keys: readonly number[]): readonly number[] => keys;
      readonly byId = (user: User) => user.id;
      readonly typed = <T>(value: Typed<T>): Typed<T> => value;
    }
    const setup = async () => {
      const fixture = await create(ControlHost);
      const boxes = () => [...table(fixture).querySelectorAll<HTMLInputElement>('input')];
      const act = async (change: () => void) => {
        change();
        await fixture.whenStable();
      };
      return {
        fixture,
        host: fixture.componentInstance,
        boxes,
        act,
        toggles: () => [...table(fixture).querySelectorAll<HTMLButtonElement>('tbody button')],
        names: (selector: string) =>
          [...table(fixture).querySelectorAll(selector)].map(item =>
            item.getAttribute('aria-label'),
          ),
        state: () => boxes().map(box => (box.indeterminate ? 'mixed' : box.checked)),
      };
    };

    it('adds control columns only when asked', async () => {
      const { fixture, host, act } = await setup();
      expect(table(fixture).querySelectorAll('thead th')).toHaveLength(5);

      await act(() => host.selectable.set(false));
      expect(table(fixture).querySelectorAll('input')).toHaveLength(0);
      expect(table(fixture).querySelectorAll('thead th')).toHaveLength(4);

      await act(() => host.expandable.set(false));
      expect(table(fixture).querySelectorAll('button')).toHaveLength(0);
      expect(texts(fixture, 'thead th')).toEqual(['Name', 'City', 'Admin']);
    });

    it('names the controls after the row header, or else the row number', async () => {
      const { fixture, host, names, act } = await setup();
      expect(names('input')).toEqual([
        'Select all rows',
        'Select Ada',
        'Select Grace',
        'Select row 3',
      ]);
      expect(names('tbody button')).toEqual([
        'Details of Ada',
        'Details of Grace',
        'Details of row 3',
      ]);
      expect(texts(fixture, 'thead th:nth-child(2)')).toEqual(['Details']);

      await act(() => host.displayed.set(['city']));
      expect(names('tbody input')).toEqual(['Select Ada', 'Select Grace', 'Select row 3']);

      await act(() =>
        host.labels.set({
          selectAll: 'Todos',
          selectRow: name => `Elegir ${name}`,
          expandHeader: 'Más',
          expandRow: name => `Más de ${name}`,
          rowName: position => `fila ${position}`,
        }),
      );
      expect(names('input')).toEqual(['Todos', 'Elegir Ada', 'Elegir Grace', 'Elegir fila 3']);
      expect(names('tbody button')).toEqual(['Más de Ada', 'Más de Grace', 'Más de fila 3']);
      expect(texts(fixture, 'thead th:nth-child(2)')).toEqual(['Más']);
    });

    it('uses a numeric row header, zero included, and never an object', async () => {
      const { host, names, act } = await setup();
      const rowHeader = <Value>(value: (user: User) => Value) =>
        zdTableColumns<User>()({ name: { header: 'Name', rowHeader: true, value } });
      const replace = (columns: unknown) => {
        host.columns.set(columns as ReturnType<typeof defineColumns>);
        host.expansionColumns.set({});
      };

      await act(() => replace(rowHeader(user => user.id - 1)));
      expect(names('tbody input')).toEqual(['Select 0', 'Select 1', 'Select 2']);

      await act(() => replace(rowHeader(user => user.city)));
      expect(names('tbody input')).toEqual(['Select row 1', 'Select row 2', 'Select row 3']);
    });

    it('selects rows and marks them', async () => {
      const { fixture, host, boxes, state, act } = await setup();

      await act(() => {
        boxes()[2].click();
        // Code that reads the checkbox straight after the click sees the new state.
        expect(boxes()[2].checked).toBe(true);
      });
      expect(host.selected()).toEqual([2]);
      expect(state()).toEqual(['mixed', false, true, false]);
      expect(texts(fixture, 'tr[data-selected] th')).toEqual(['Grace']);

      await act(() => boxes()[1].click());
      await act(() => boxes()[2].click());
      expect(host.selected()).toEqual([1]);
      expect(state()).toEqual(['mixed', true, false, false]);
    });

    it('selects and clears every row, keeping keys from other pages', async () => {
      const { host, boxes, state, act } = await setup();
      await act(() => host.selected.set([99, 2]));
      expect(state()[0]).toBe('mixed');

      await act(() => boxes()[0].click());
      expect(host.selected()).toEqual([99, 2, 1, 3]);
      expect(state()).toEqual([true, true, true, true]);

      await act(() => boxes()[0].click());
      expect(host.selected()).toEqual([99]);
      expect(state()).toEqual([false, false, false, false]);
    });

    it('leaves rows that cannot be selected out of select-all', async () => {
      const { host, boxes, state, act } = await setup();
      await act(() => {
        host.rowSelectable.set(user => user.id !== 2);
        host.selected.set([2]);
      });
      expect(boxes().map(box => box.disabled)).toEqual([false, false, true, false]);
      expect(state()).toEqual([false, false, true, false]);

      await act(() => boxes()[0].click());
      expect(host.selected()).toEqual([2, 1, 3]);
      await act(() => boxes()[0].click());
      expect(host.selected()).toEqual([2]);

      await act(() => host.rowSelectable.set(() => false));
      expect(boxes()[0].disabled).toBe(true);
      expect(state()[0]).toBe(false);
    });

    it('shows the real state when the owner refuses a selection', async () => {
      const { host, boxes, state, act } = await setup();
      host.accept = () => [1];
      await act(() => host.selected.set([1]));

      await act(() => boxes()[2].click());
      expect(state()).toEqual(['mixed', true, false, false]);
      await act(() => boxes()[1].click());
      expect(state()).toEqual(['mixed', true, false, false]);
      await act(() => boxes()[0].click());
      expect(state()).toEqual(['mixed', true, false, false]);
    });

    it('expands a full-width row below its row', async () => {
      const { fixture, host, toggles, act } = await setup();
      expect(toggles().map(button => button.getAttribute('aria-expanded'))).toEqual([
        'false',
        'false',
        'false',
      ]);
      const [ada, grace] = toggles();
      expect(grace.getAttribute('type')).toBe('button');
      expect(grace.textContent.trim()).toBe('+');

      await act(() => grace.click());
      expect(host.expanded()).toEqual([2]);
      expect(grace.getAttribute('aria-expanded')).toBe('true');
      expect(grace.textContent.trim()).toBe('−');
      expect(texts(fixture, 'tr[data-expanded] th')).toEqual(['Grace']);
      const [spacer, expansion] = [...table(fixture).tBodies[0].rows].slice(2, 4);
      expect(spacer.hidden).toBe(true);
      expect(expansion.textContent.trim()).toBe('1 New York');
      expect(expansion.cells).toHaveLength(1);
      expect(expansion.cells[0].colSpan).toBe(5);

      await act(() => ada.click());
      expect(host.expanded()).toEqual([2, 1]);
      expect(texts(fixture, 'tbody p')).toEqual(['0 London', '1 New York']);

      await act(() => ada.click());
      await act(() => grace.click());
      expect(host.expanded()).toEqual([]);
      expect(table(fixture).tBodies[0].rows).toHaveLength(3);
      expect(grace.isConnected).toBe(true);
    });

    it('adds no row when there is no expansion template', async () => {
      const { fixture, host, act } = await setup();
      await act(() => {
        host.hasExpansion.set(false);
        host.expanded.set([1]);
      });

      expect(table(fixture).tBodies[0].rows).toHaveLength(3);
    });

    it('omits the button of a row that cannot expand, and expands without the column', async () => {
      const { fixture, host, names, act } = await setup();
      await act(() => host.rowExpandable.set(user => user.id === 1));
      expect(names('tbody button')).toEqual(['Details of Ada']);
      expect(table(fixture).tBodies[0].rows[1].cells).toHaveLength(5);

      await act(() => {
        host.expandable.set(false);
        host.expanded.set([1, 2]);
      });
      // `rowExpandable` only leaves out the button.
      expect(texts(fixture, 'tbody p')).toEqual(['0 London', '1 New York']);
      expect(one(fixture, '.cell-class').getAttribute('colspan')).toBe('4');
    });

    it('adds classes to the controls and the expansion row', async () => {
      const { fixture, host, act } = await setup();
      await act(() => host.expanded.set([1]));

      expect(table(fixture).querySelectorAll('thead th.control-class')).toHaveLength(2);
      expect(table(fixture).querySelectorAll('tbody td.control-class')).toHaveLength(6);
      expect(table(fixture).querySelectorAll('input.checkbox.checkbox-class')).toHaveLength(4);
      expect(table(fixture).querySelectorAll('button.toggle-class')).toHaveLength(3);
      expect(table(fixture).querySelectorAll('tr.row-class > td.cell-class')).toHaveLength(1);
    });

    it('spans the empty message over the control columns', async () => {
      const { fixture, host, boxes, act } = await setup();
      await act(() => host.rows.set([]));

      expect(one(fixture, 'tbody td').getAttribute('colspan')).toBe('5');
      expect(boxes()[0].disabled).toBe(true);
      expect(boxes()[0].checked).toBe(false);
    });

    it('does not report control or expansion clicks as row clicks', async () => {
      const { fixture, host, boxes, toggles, act } = await setup();

      await act(() => boxes()[1].click());
      await act(() => toggles()[0].click());
      one(fixture, 'tbody p').click();
      expect(host.clicks).toEqual([]);

      one(fixture, 'tbody th').click();
      expect(host.clicks).toEqual([users[0]]);
    });

    it('leaves the templates of a table inside a cell to that table', async () => {
      @Component({
        imports: [ZdTableData, ZdTableCellContent, ZdTableEmpty, ZdTableExpansion],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          <table zdTable [rows]="rows()" [columns]="outer" [rowKey]="byId" [expanded]="[1]">
            <ng-template [zdTableCellContent]="outer.city">
              <table zdTable [rows]="users" [columns]="inner" [rowKey]="byId" [expanded]="[2]">
                <ng-template [zdTableExpansion]="inner" let-user>
                  <p>Inner {{ user.name }}</p>
                </ng-template>
                <ng-template zdTableEmpty>Inner empty</ng-template>
              </table>
            </ng-template>
          </table>
        `,
      })
      class NestedHost {
        readonly outer = defineColumns('Outer');
        readonly inner = defineColumns('Inner');
        readonly users = users;
        readonly rows = signal<readonly User[]>([users[0]]);
        readonly byId = (user: User) => user.id;
      }
      const fixture = await create(NestedHost);
      expect(texts(fixture, 'p')).toEqual(['Inner Grace']);

      fixture.componentInstance.rows.set([]);
      await fixture.whenStable();
      expect(texts(fixture, 'tbody td')).toEqual(['No results']);
    });

    it('lets the owner remove the table in response to a selection', async () => {
      @Component({
        imports: [ZdTableData],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          @if (open()) {
            <table
              zdTable
              selectable
              [rows]="users"
              [columns]="columns"
              [rowKey]="byId"
              (selectedChange)="close($event)"
            ></table>
          }
        `,
      })
      class PickerHost {
        readonly open = signal(true);
        readonly columns = defineColumns('City');
        readonly users = users;
        readonly byId = (user: User) => user.id;
        readonly picked: (readonly number[])[] = [];
        private readonly changeDetector = inject(ChangeDetectorRef);
        close(keys: readonly number[]): void {
          this.picked.push(keys);
          this.open.set(false);
          this.changeDetector.detectChanges();
        }
      }
      const handleError = vi.fn();
      TestBed.configureTestingModule({
        providers: [{ provide: ErrorHandler, useValue: { handleError } }],
      });
      for (const [box, keys] of [
        [0, [1, 2]],
        [1, [1]],
      ] as const) {
        const fixture = await create(PickerHost);
        table(fixture).querySelectorAll('input')[box].click();
        await fixture.whenStable();

        expect(fixture.componentInstance.picked).toEqual([keys]);
        expect(table(fixture)).toBeNull();
      }
      expect(handleError).not.toHaveBeenCalled();
    });

    it('accepts a copy of its columns for the expansion, but not those of another table', async () => {
      const { fixture, host, act } = await setup();
      await act(() => host.expansionColumns.set({ ...host.columns() }));
      await act(() => host.expansionColumns.set({ ...host.columns(), city: undefined }));

      host.expansionColumns.set(defineColumns('City'));
      expect(() => fixture.detectChanges()).toThrow(/the column "name" of another table/);
    });
  });

  it('exposes typed context guards', () => {
    expect(ZdTableHeaderContent.ngTemplateContextGuard(null!, {})).toBe(true);
    expect(ZdTableCellContent.ngTemplateContextGuard(null!, {})).toBe(true);
    expect(ZdTableCellElement.ngTemplateContextGuard(null!, {})).toBe(true);
    expect(ZdTableExpansion.ngTemplateContextGuard(null!, {})).toBe(true);
  });

  describe('rowClick', () => {
    // The table is inside a dialog and a label, whose own markup must not hide row clicks.
    @Component({
      imports: [ZdTableData, ZdTableCellContent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <dialog open>
          <div role="listbox">
            <table
              zdTable
              [rows]="rows()"
              [columns]="columns"
              [rowKey]="byId"
              (rowClick)="clicks.push($event)"
            >
              <ng-template [zdTableCellContent]="columns.city">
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
      readonly clicks: ZdTableRowClick<User>[] = [];
      readonly byId = (user: User) => user.id;
    }
    const click = (fixture: ComponentFixture<unknown>, selector: string) =>
      one(fixture, selector).dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      );

    it('listens on the body, and only when rowClick is used', async () => {
      const listeners = vi.spyOn(EventTarget.prototype, 'addEventListener');
      onTestFinished(() => listeners.mockRestore());
      const targets = () =>
        listeners.mock.contexts.flatMap((target, index) =>
          listeners.mock.calls[index][0] === 'click' && (target as Element).closest?.('table')
            ? (target as Element).localName
            : [],
        );
      @Component({
        imports: [ZdTableData],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `<table zdTable [rows]="rows" [columns]="columns" [rowKey]="byId"></table>`,
      })
      class SilentHost {
        readonly table = viewChild.required(ZdTableData);
        readonly columns = defineColumns('City');
        readonly rows = users;
        readonly byId = (user: User) => user.id;
      }

      const fixture = await create(SilentHost);
      expect(targets()).toEqual([]);

      // A subscription in code counts too, also after the first render.
      const clicks: User[] = [];
      fixture.componentInstance.table().rowClick.subscribe(event => clicks.push(event.row as User));
      await fixture.whenStable();
      expect(targets()).toEqual(['tbody']);
      click(fixture, 'tbody td');
      expect(clicks).toEqual([users[0]]);

      listeners.mockClear();
      await create(ClickHost);
      expect(targets().filter(name => ['tr', 'tbody', 'table'].includes(name))).toEqual(['tbody']);
    });

    it('emits the clicked row after the rows change order', async () => {
      const fixture = await create(ClickHost);
      const { clicks, rows } = fixture.componentInstance;
      rows.set([...users]);
      await fixture.whenStable();
      rows.set([...users].reverse());
      await fixture.whenStable();

      click(fixture, 'tbody tr:first-child th');
      click(fixture, 'tbody tr:last-child th');
      click(fixture, 'tbody');

      expect(clicks.map(({ row }) => row)).toEqual([users.at(-1), users[0]]);
    });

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

describe('one zdTable', () => {
  @Component({
    imports: [zdTableImports],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <table zdTable zebra size="sm">
        <tbody>
          <tr>
            <td>Written</td>
          </tr>
        </tbody>
      </table>
      <table zdTable zebra size="sm" [rows]="users" [columns]="columns" [rowKey]="byId"></table>
      <table zdTable zebra size="sm" zdTableGrid columns="ignored">
        <tbody>
          <tr>
            <td>Grid</td>
          </tr>
        </tbody>
      </table>
    `,
  })
  class OneNameHost {
    readonly users = users;
    readonly columns = defineColumns('City');
    readonly byId = (user: User) => user.id;
    readonly styling = viewChildren(ZdTable);
    readonly drawn = viewChildren(ZdTableData);
  }

  it('styles every table, and draws rows only with columns and without a grid', () => {
    const fixture = TestBed.createComponent(OneNameHost);
    fixture.detectChanges();
    const tables = [...(fixture.nativeElement as HTMLElement).querySelectorAll('table')];

    expect(tables.map(({ className }) => className.split(' ').sort())).toEqual(
      Array(3).fill(['table', 'table-sm', 'table-zebra']),
    );
    expect(tables.map(({ tBodies }) => tBodies[0].textContent.replace(/\s+/g, ' ').trim())).toEqual(
      ['Written', expect.stringContaining('Ada'), 'Grid'],
    );
    expect(fixture.componentInstance.styling()).toHaveLength(3);
    expect(fixture.componentInstance.drawn()).toHaveLength(1);
  });

  it('offers every part in zdTableImports', () => {
    expect(new Set<unknown>(zdTableImports)).toEqual(
      new Set([
        ZdTable,
        ZdTableData,
        ZdTableHeaderContent,
        ZdTableCellContent,
        ZdTableCellElement,
        ZdTableExpansion,
        ZdTableEmpty,
      ]),
    );
  });
});
