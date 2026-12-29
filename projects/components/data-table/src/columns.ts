/** A value a column can be sorted by. */
export type ZdDataTableSortValue = string | number | bigint | boolean | Date | null | undefined;

/**
 * Options for one column of a Data Table. To define options outside `zdDataTableColumns`, use
 * `satisfies ZdDataTableColumnOptions<Row, unknown>`, which keeps the inferred value type. An
 * annotation replaces it with the type written there.
 */
export interface ZdDataTableColumnOptions<Row, Value> {
  /** Text of the column header. */
  readonly header: string;
  /** Reads the cell value. Defaults to the row property with the column's key. */
  readonly value?: (row: Row) => Value;
  /** Marks the column that names each row. At most one column can set it. */
  readonly rowHeader?: boolean;
  /** Adds a sort button to the header. */
  readonly sortable?: boolean;
  /** Value to sort by, when it differs from the cell value. */
  readonly sortValue?: (row: Row) => ZdDataTableSortValue;
  /** Classes for the header cell and every body cell. */
  readonly class?: string;
  /** Classes for the header cell only. */
  readonly headerClass?: string;
  /** Classes for body cells only, fixed or chosen per row. */
  readonly cellClass?: string | ((row: Row) => string | null | undefined);
}

/** A column created by `zdDataTableColumns`. Templates bind it to get a typed row and value. */
export interface ZdDataTableColumn<Row, Value = unknown, Key extends string = string> extends Omit<
  ZdDataTableColumnOptions<Row, Value>,
  'value'
> {
  readonly key: Key;
  readonly value: (row: Row) => Value;
}

/**
 * The value type of a column: what its `value` function returns, or else the type of the row
 * property with the same key. `any` is kept as it is, and columns whose keys are only known at
 * runtime have `unknown` values unless their functions say otherwise. Under a known key, a function
 * typed to return `unknown` looks the same as a missing one, so give it a more specific return type.
 */
export type ZdDataTableColumnValue<Row, Key, Value> = 0 extends 1 & Value
  ? Value
  : unknown extends Value
    ? string extends Key
      ? unknown
      : Row extends unknown
        ? Key extends keyof Row
          ? Row[Key]
          : Key extends `${infer Index extends number}`
            ? Index extends keyof Row
              ? Row[Index]
              : undefined
            : undefined
        : never
    : Value;

/** Columns by key, in display order. A column that is only defined conditionally stays optional. */
export type ZdDataTableColumns<Row, Values> = {
  readonly [Key in keyof Values as Key & string]: ZdDataTableColumn<
    Row,
    ZdDataTableColumnValue<Row, Key, Values[Key]>,
    Key & string
  >;
};

/** Finds a column by a key that can come from outside, such as a URL, so inherited names do not count. */
export function findColumn<Column>(
  columns: Readonly<Record<string, Column>>,
  key: string,
): Column | undefined {
  return Object.hasOwn(columns, key) ? columns[key] : undefined;
}

/**
 * Defines the columns of a Data Table. Call it twice, so that the row type is given and the value
 * types are inferred:
 *
 * ```ts
 * const columns = zdDataTableColumns<User>()({
 *   name: { header: 'Name', rowHeader: true },
 *   city: { header: 'City', value: user => user.city.name },
 * });
 * ```
 *
 * Columns keep the order they are written in, except that JavaScript lists whole-number keys first.
 */
export function zdDataTableColumns<Row>(): <Values>(definitions: {
  readonly [Key in keyof Values]: ZdDataTableColumnOptions<Row, Values[Key]>;
}) => ZdDataTableColumns<Row, Values> {
  return <Values>(definitions: {
    readonly [Key in keyof Values]: ZdDataTableColumnOptions<Row, Values[Key]>;
  }) => {
    const entries = Object.entries<ZdDataTableColumnOptions<Row, unknown>>(definitions);
    const rowHeaders = entries.filter(([, options]) => options.rowHeader).map(([key]) => key);
    if (rowHeaders.length > 1)
      throw new RangeError(
        `Zordon UI Data Table allows one rowHeader column; received ${rowHeaders.join(', ')}.`,
      );
    return Object.fromEntries(
      entries.map(([key, options]) => [
        key,
        { ...options, key, value: options.value ?? ((row: Row) => row[key as keyof Row]) },
      ]),
    ) as ZdDataTableColumns<Row, Values>;
  };
}
