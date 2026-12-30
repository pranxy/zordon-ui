import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ZdButton } from '@pranxy/zordon-ui/button';
import { ZdTable } from '@pranxy/zordon-ui/table';
import { zdTableColumns, ZdTableData } from '@pranxy/zordon-ui/table-data';
import { ZdTabs } from '@pranxy/zordon-ui/tabs';
import { entryCount } from './entries';

@Component({
  selector: 'zd-consumer',
  imports: [FormsModule, ZdButton, ZdTable, ZdTableData, ZdTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p data-testid="entries">{{ entries }}</p>
    <button zdButton (click)="count.set(count() + 1)">Increment</button>
    <p data-testid="count">{{ count() }}</p>
    <label>Name <input [(ngModel)]="name" /></label>
    <p data-testid="name">{{ name() }}</p>
    <zd-tabs
      label="Consumer tabs"
      [items]="items"
      [activeId]="active()"
      (activeIdChange)="active.set($event)"
    />
    <table zdTable zebra aria-label="Written table">
      <tbody>
        <tr>
          <td>Written row</td>
        </tr>
      </tbody>
    </table>
    <table
      zdTable
      zebra
      aria-label="Drawn table"
      [rows]="rows"
      [columns]="columns"
      [rowKey]="rowKey"
    ></table>
  `,
})
export class Consumer {
  readonly entries = entryCount;
  readonly count = signal(0);
  readonly name = signal('');
  readonly active = signal('first');
  readonly items = [
    { id: 'first', label: 'First', content: 'First panel' },
    { id: 'second', label: 'Second', content: 'Second panel' },
  ];
  readonly rows = [{ id: 1, name: 'Drawn row' }];
  readonly columns = zdTableColumns<{ id: number; name: string }>()({ name: { header: 'Name' } });
  readonly rowKey = (row: { id: number }) => row.id;
}
