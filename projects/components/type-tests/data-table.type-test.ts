import {
  ZdDataTableCell,
  ZdDataTableCellElement,
  zdDataTableColumns,
  ZdDataTableExpansion,
  ZdDataTableHeader,
  type ZdDataTableColumn,
  type ZdDataTableColumnOptions,
  type ZdDataTableRowClick,
  type ZdDataTableSort,
  type ZdDataTableSortValue,
  zdSortRows,
} from '@pranxy/zordon-ui/data-table';

interface User {
  readonly name: string;
  readonly joined: Date;
  readonly nickname?: string | null;
  readonly city: { readonly name: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Untyped data must stay untyped.
  readonly meta: any;
}

/** True only for the same type, so `any` never passes for a specific type. */
type Same<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type ValueOf<Column> = Column extends { readonly value: (row: User) => infer Value }
  ? Value
  : never;
const same = <Expected extends true>(): Expected | void => undefined;

const columns = zdDataTableColumns<User>()({
  name: { header: 'Name', rowHeader: true, sortable: true },
  joined: { header: 'Joined', sortValue: user => user.joined },
  nickname: { header: 'Nickname' },
  city: {
    header: 'City',
    value: user => user.city.name,
    class: 'hidden lg:table-cell',
    cellClass: user => (user.name === 'Ada' ? 'font-bold' : null),
  },
  total: { header: 'Total', value: user => user.meta.total },
  actions: { header: 'Actions' },
});

// Values come from the function, then the row property, then undefined.
same<Same<ValueOf<typeof columns.name>, string>>();
same<Same<ValueOf<typeof columns.joined>, Date>>();
same<Same<ValueOf<typeof columns.nickname>, string | null | undefined>>();
same<Same<ValueOf<typeof columns.city>, string>>();
same<Same<ValueOf<typeof columns.actions>, undefined>>();
// An `any` value stays `any`.
same<0 extends 1 & ValueOf<typeof columns.total> ? true : false>();

// Keys are literal and known.
same<Same<keyof typeof columns, 'name' | 'joined' | 'nickname' | 'city' | 'total' | 'actions'>>();
same<Same<typeof columns.city.key, 'city'>>();
// @ts-expect-error The column does not exist.
void columns.missing;

// Columns carry their row type.
const city: ZdDataTableColumn<User, string> = columns.city;
void city;
// @ts-expect-error The city value is a string.
const wrongValue: ZdDataTableColumn<User, number> = columns.city;
void wrongValue;
// @ts-expect-error The column reads users.
columns.city.value({ name: 'Ada' });

// Shared options keep their value type with `satisfies`.
const shared = {
  header: 'City',
  value: user => user.city.name,
} satisfies ZdDataTableColumnOptions<User, unknown>;
const sharedColumns = zdDataTableColumns<User>()({ city: shared });
same<Same<ValueOf<typeof sharedColumns.city>, string>>();
void sharedColumns;
// @ts-expect-error An annotation must name its value type, or it would hide the real one.
type MissingValueType = ZdDataTableColumnOptions<User>;
declare const missingValueType: MissingValueType;
void missingValueType;

// Keys known only at runtime give unknown values, never a wrong type.
declare const definitions: Record<string, ZdDataTableColumnOptions<User, unknown>>;
const dynamicColumns = zdDataTableColumns<User>()(definitions);
same<Same<ValueOf<(typeof dynamicColumns)[string]>, unknown>>();
void dynamicColumns;

// Properties of only some union members, and numeric property names, are found.
type Shape = { readonly kind: 'a'; readonly width: number } | { readonly kind: 'b' };
const shapes = zdDataTableColumns<Shape>()({
  kind: { header: 'Kind' },
  width: { header: 'Width' },
});
const kind: ZdDataTableColumn<Shape, 'a' | 'b'> = shapes.kind;
const width: ZdDataTableColumn<Shape, number | undefined> = shapes.width;
void kind;
void width;
same<Same<ReturnType<typeof shapes.width.value>, number | undefined>>();
// @ts-expect-error Some shapes have no width.
const alwaysWidth: ZdDataTableColumn<Shape, number> = shapes.width;
void alwaysWidth;
const years = zdDataTableColumns<{ readonly 2024: number }>()({ 2024: { header: '2024' } });
const year: ZdDataTableColumn<{ readonly 2024: number }, number> = years[2024];
void year;

// Columns added conditionally may be missing.
declare const isAdmin: boolean;
const conditional = zdDataTableColumns<User>()({
  name: { header: 'Name' },
  ...(isAdmin ? { town: { header: 'Town', value: (user: User) => user.city.name } } : {}),
});
// @ts-expect-error The column is not always defined.
void conditional.town.value;
same<Same<ValueOf<NonNullable<typeof conditional.town>>, string>>();
const columnSet: Record<string, ZdDataTableColumn<User> | undefined> = conditional;
void columnSet;

// Columns do not accept rows that lack what they read.
declare const named: ZdDataTableColumn<{ readonly name: string }, string>;
// @ts-expect-error The column needs a name that not every row has.
const unsafe: ZdDataTableColumn<object, string> = named;
void unsafe;

const sortValue: ZdDataTableSortValue = new Date(0);
void sortValue;

const define = zdDataTableColumns<User>();
// @ts-expect-error A header is required.
define({ name: {} });
// @ts-expect-error Users have no such property.
define({ name: { header: 'Name', value: user => user.missing } });
// @ts-expect-error Objects have no sort order.
define({ name: { header: 'Name', sortValue: user => user.city } });
// @ts-expect-error Class functions receive typed rows.
define({ name: { header: 'Name', cellClass: user => user.missing } });
// @ts-expect-error Class functions return classes.
define({ name: { header: 'Name', cellClass: () => 1 } });
// @ts-expect-error The option is called sortable.
define({ name: { header: 'Name', sortble: true } });

// Template contexts carry the row and value of the directive.
declare const context: unknown;
declare const header: ZdDataTableHeader<User, Date>;
declare const cell: ZdDataTableCell<User, Date>;
declare const cellElement: ZdDataTableCellElement<User, Date>;
if (ZdDataTableHeader.ngTemplateContextGuard(header, context)) {
  same<Same<typeof context.$implicit, ZdDataTableColumn<User, Date>>>();
  same<Same<typeof context.direction, 'asc' | 'desc' | null>>();
}
if (ZdDataTableCell.ngTemplateContextGuard(cell, context)) {
  same<Same<typeof context.$implicit, User>>();
  same<Same<typeof context.value, Date>>();
  same<Same<typeof context.index, number>>();
  same<Same<typeof context.column, ZdDataTableColumn<User, Date>>>();
  // @ts-expect-error Only cell-element templates apply the classes themselves.
  void context.cellClass;
}
if (ZdDataTableCellElement.ngTemplateContextGuard(cellElement, context)) {
  same<Same<typeof context.$implicit, User>>();
  same<Same<typeof context.value, Date>>();
  same<Same<typeof context.cellClass, string>>();
}
declare const expansion: ZdDataTableExpansion<User>;
if (ZdDataTableExpansion.ngTemplateContextGuard(expansion, context)) {
  same<Same<typeof context.$implicit, User>>();
  same<Same<typeof context.index, number>>();
}

declare const rowClick: ZdDataTableRowClick<User>;
same<Same<typeof rowClick.row, User>>();
same<Same<typeof rowClick.event, MouseEvent>>();
void rowClick;

// The sort helper keeps the row type and accepts only the keys of its columns.
declare const users: readonly User[];
declare const sort: ZdDataTableSort<'name' | 'city'> | null;
const sorted = zdSortRows(users, columns, sort, 'pt');
same<Same<typeof sorted, User[]>>();
void sorted;
// @ts-expect-error `missing` is not a column.
zdSortRows(users, columns, { column: 'missing', direction: 'asc' });
// @ts-expect-error The columns belong to another row type.
zdSortRows([{ id: 1 }], columns, null);
// @ts-expect-error The direction is `asc` or `desc`.
zdSortRows(users, columns, { column: 'name', direction: 'up' });
