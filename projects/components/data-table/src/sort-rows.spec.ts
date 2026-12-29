import { type ZdDataTableColumn, zdDataTableColumns, zdSortRows } from './public-api';

interface Item {
  readonly id: number;
  readonly value?: unknown;
}

const columns = zdDataTableColumns<Item>()({
  id: { header: 'ID' },
  value: { header: 'Value' },
  reversed: { header: 'Reversed', value: item => item.id, sortValue: item => -item.id },
});
const items = (...values: readonly unknown[]): readonly Item[] =>
  values.map((value, id) => ({ id, value }));
const sorted = (values: readonly unknown[], direction: 'asc' | 'desc', locale?: string) =>
  zdSortRows(items(...values), columns, { column: 'value', direction }, locale).map(
    item => item.value,
  );

describe('zdSortRows', () => {
  const early = new Date('2024-01-01');
  const late = new Date('2025-01-01');

  it.each([
    ['text', ['b', 'a', 'C', 'á'], ['a', 'á', 'b', 'C']],
    ['numbers', [10, 9, -1], [-1, 9, 10]],
    ['bigints', [10n, 9n], [9n, 10n]],
    ['booleans', [true, false], [false, true]],
    ['dates', [late, early], [early, late]],
    ['mixed text and numbers', [10, '5', 9], [9, 10, '5']],
  ])('sorts %s in both directions', (_, values, expected) => {
    expect(sorted(values, 'asc')).toEqual(expected);
    expect(sorted(values, 'desc')).toEqual([...expected].reverse());
  });

  it.each([[null], [undefined], [Number.NaN], [new Date('')]])(
    'keeps the empty value %s last in both directions',
    empty => {
      expect(sorted([empty, 1, 2], 'asc')).toEqual([1, 2, empty]);
      expect(sorted([1, empty, 2], 'desc')).toEqual([2, 1, empty]);
    },
  );

  it('keeps the order of equal and of empty rows in both directions', () => {
    const rows = items('x', null, 'x', null, 'x');
    for (const direction of ['asc', 'desc'] as const)
      expect(
        zdSortRows(rows, columns, { column: 'value', direction }).map(item => item.id),
      ).toEqual([0, 2, 4, 1, 3]);
  });

  it('prefers sortValue over value', () => {
    expect(
      zdSortRows(items('a', 'b'), columns, { column: 'reversed', direction: 'asc' }).map(
        item => item.id,
      ),
    ).toEqual([1, 0]);
  });

  it('orders text by the locale, with a default that does not depend on the environment', () => {
    // Swedish puts ä after z. English puts it beside a.
    expect(sorted(['z', 'ä'], 'asc')).toEqual(['ä', 'z']);
    expect(sorted(['ä', 'z'], 'asc', 'sv')).toEqual(['z', 'ä']);

    const collator = vi.spyOn(Intl, 'Collator');
    sorted(['a'], 'asc');
    expect(collator).toHaveBeenCalledExactlyOnceWith('en-US');
    collator.mockRestore();
  });

  it('returns a new array and leaves its input alone', () => {
    const rows = Object.freeze([...items(2, 1)]);

    expect(zdSortRows(rows, columns, { column: 'value', direction: 'asc' })).toEqual([
      rows[1],
      rows[0],
    ]);
    const copy = zdSortRows(rows, columns, null);
    expect(copy).toEqual(rows);
    expect(copy).not.toBe(rows);
  });

  it.each([['missing'], ['constructor'], ['__proto__']])(
    'keeps the order when the sorted column %s is not defined',
    column => {
      const dynamic: Readonly<Record<string, ZdDataTableColumn<Item>>> = columns;

      expect(
        zdSortRows(items(2, 1), dynamic, { column, direction: 'desc' }).map(item => item.value),
      ).toEqual([2, 1]);
    },
  );
});
