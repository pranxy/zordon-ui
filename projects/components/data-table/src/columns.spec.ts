import { zdDataTableColumns } from './public-api';

interface User {
  readonly name: string;
  readonly city: { readonly name: string };
}

const user: User = { name: 'Ada', city: { name: 'London' } };

describe('zdDataTableColumns', () => {
  it('keeps the written order and gives every column its key', () => {
    const columns = zdDataTableColumns<User>()({
      name: { header: 'Name' },
      city: { header: 'City' },
      actions: { header: 'Actions' },
    });

    expect(Object.keys(columns)).toEqual(['name', 'city', 'actions']);
    expect(Object.values(columns).map(column => column.key)).toEqual(['name', 'city', 'actions']);
  });

  it('reads the row property with the same key unless a value function is given', () => {
    const columns = zdDataTableColumns<User>()({
      name: { header: 'Name' },
      city: { header: 'City', value: row => row.city.name },
      actions: { header: 'Actions' },
    });

    expect(columns.name.value(user)).toBe('Ada');
    expect(columns.city.value(user)).toBe('London');
    expect(columns.actions.value(user)).toBeUndefined();
  });

  it('reads numeric properties and skips properties a row does not have', () => {
    type Row = { readonly 2024: number; readonly note?: string };
    const columns = zdDataTableColumns<Row>()({
      2024: { header: '2024' },
      note: { header: 'Note' },
    });

    expect(columns[2024].value({ 2024: 7 })).toBe(7);
    expect(columns.note.value({ 2024: 7 })).toBeUndefined();
  });

  it('keeps the other options and leaves the definitions unchanged', () => {
    const cellClass = (row: User) => (row.name === 'Ada' ? 'font-bold' : null);
    const name = { header: 'Name', rowHeader: true, sortable: true, class: 'w-1', cellClass };

    const columns = zdDataTableColumns<User>()({ name });

    expect(columns.name).toMatchObject(name);
    expect(Object.keys(name)).not.toContain('key');
  });

  it('allows one row header and names the columns when there are more', () => {
    const define = zdDataTableColumns<User>();

    expect(() => define({ name: { header: 'Name', rowHeader: true } })).not.toThrow();
    expect(() =>
      define({
        name: { header: 'Name', rowHeader: true },
        city: { header: 'City', rowHeader: true },
      }),
    ).toThrow(
      new RangeError('Zordon UI Data Table allows one rowHeader column; received name, city.'),
    );
  });
});
