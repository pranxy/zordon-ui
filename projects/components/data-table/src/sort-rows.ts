import { findColumn, type ZdDataTableColumn } from './columns';

/** The column a Data Table is sorted by, and its direction. */
export interface ZdDataTableSort<Key extends string = string> {
  readonly column: Key;
  readonly direction: 'asc' | 'desc';
}

/**
 * Returns a sorted copy of local rows, using each column's `sortValue` or else its `value`. Equal
 * rows keep their order, and empty values (`null`, `undefined`, `NaN`, invalid dates) come last in
 * both directions. Text follows `locale`, which has a fixed default so that the server and the
 * browser agree; pass the app's `LOCALE_ID` for localized order. Values that are not a
 * `ZdDataTableSortValue`, such as objects, have no order, so give their column a `sortValue`.
 */
export function zdSortRows<
  Row,
  Columns extends Readonly<Record<string, ZdDataTableColumn<Row> | undefined>>,
>(
  rows: readonly Row[],
  columns: Columns,
  sort: ZdDataTableSort<keyof Columns & string> | null,
  locale = 'en-US',
): Row[] {
  const column = sort && findColumn(columns, sort.column);
  if (!column) return [...rows];
  const read = column.sortValue ?? column.value;
  const { compare } = new Intl.Collator(locale);
  const sign = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map(row => ({ row, value: read(row) }))
    .sort((a, b) => {
      const emptyA = isEmpty(a.value);
      const emptyB = isEmpty(b.value);
      if (emptyA || emptyB) return Number(emptyA) - Number(emptyB);
      return sign * compareValues(a.value, b.value, compare);
    })
    .map(({ row }) => row);
}

function isEmpty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    ((typeof value === 'number' || value instanceof Date) && Number.isNaN(Number(value)))
  );
}

/** Text comes after other values, so a column that mixes them still has one consistent order. */
function compareValues(a: unknown, b: unknown, compareText: Intl.Collator['compare']): number {
  if (typeof a === 'string' && typeof b === 'string') return compareText(a, b);
  if (typeof a === 'string') return 1;
  if (typeof b === 'string') return -1;
  const [left, right] = [a, b] as [number, number];
  return Number(left > right) - Number(left < right);
}
