import type { Locator } from '@playwright/test';

import { expect, test } from './fixtures/accessibility';

test.beforeEach(async ({ page }) => {
  await page.goto('/__zordon-tests__/table-data');
});

const pinnedOwners = ['table', 'template'] as const;

/** Scrolls until the target is centred under the pinned element, then reports what is painted. */
const scrollUnder = (scroller: Locator, targetSelector: string, pinnedSelector: string) =>
  scroller.evaluate(
    (element, [targetCss, pinnedCss]) => {
      const target = element.querySelector(targetCss)!;
      const pinned = element.querySelector(pinnedCss)!;
      const centre = (item: Element) => {
        const box = item.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      };
      // Only points inside the viewport can be tested.
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
      element.scrollLeft += centre(target).x - centre(pinned).x;
      const point = centre(target);
      const box = pinned.getBoundingClientRect();
      return {
        overlaps:
          point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom,
        pinnedOnTop: pinned.contains(document.elementFromPoint(point.x, point.y)),
      };
    },
    [targetSelector, pinnedSelector] as const,
  );

test('Table data renders a native, accessible table with templates and an empty state', async ({
  page,
  runAxeScan,
}) => {
  const table = page.getByRole('table', { name: 'Users' });
  await expect(table.getByRole('columnheader')).toHaveText([
    '',
    'Details',
    'Name',
    'City',
    'Actions',
  ]);
  // The name of the expand column is only for screen readers.
  const hidden = table.getByText('Details', { exact: true });
  expect(await hidden.boundingBox()).toMatchObject({ width: 1, height: 1 });
  await expect(hidden).toHaveCSS('overflow', 'hidden');
  await expect(table.getByRole('rowheader').first()).toHaveText('Ada');
  await expect(table.getByRole('cell', { name: 'Total: 7. Selected: 0' })).toBeVisible();

  await table.getByRole('button', { name: 'Edit Grace' }).click();
  await expect(page.getByRole('status')).toHaveText('Editing Grace');
  await table.getByRole('rowheader', { name: 'Joan' }).click();
  await expect(page.getByRole('status')).toHaveText('Clicked Joan');
  expect((await runAxeScan()).violations).toEqual([]);

  await page.getByRole('button', { name: 'Toggle rows' }).click();
  await expect(table.getByRole('cell', { name: 'No users yet' })).toBeVisible();
  expect((await runAxeScan()).violations).toEqual([]);
});

test('Table data sorts from the header with a visible direction', async ({ page, runAxeScan }) => {
  const table = page.getByRole('table', { name: 'Users' });
  const header = table.getByRole('columnheader', { name: 'Name' });
  const button = header.getByRole('button', { name: 'Name', exact: true });
  const names = table.getByRole('rowheader');
  const indicator = header.locator('[aria-hidden]');
  await expect(indicator).toHaveCount(0);

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(names).toHaveText(['Ada', 'Alan', 'Barbara', 'Edsger', 'Grace', 'Joan', 'Mary']);
  await expect(indicator).toBeVisible();
  // Consumer utilities apply, and a full-width button keeps its text at the start of the column.
  await expect(indicator).toHaveCSS('margin-inline-start', '8px');
  await expect(button).toHaveCSS(
    'text-align',
    await header.evaluate(cell => getComputedStyle(cell).textAlign),
  );
  const ascending = await indicator.screenshot();

  await page.keyboard.press('Space');
  await expect(header).toHaveAttribute('aria-sort', 'descending');
  await expect(names).toHaveText(['Mary', 'Joan', 'Grace', 'Edsger', 'Barbara', 'Alan', 'Ada']);
  await expect(button).toBeFocused();
  await expect(indicator).toBeVisible();
  expect((await indicator.screenshot()).equals(ascending)).toBe(false);
  await expect(page.getByRole('status')).toHaveText('Nothing clicked');
  expect((await runAxeScan()).violations).toEqual([]);
});

test('Table data selects rows with the keyboard and the pointer', async ({ page, runAxeScan }) => {
  const table = page.getByRole('table', { name: 'Users' });
  const all = table.getByRole('checkbox', { name: 'Select all rows' });
  await expect(table.getByRole('checkbox', { name: 'Select Ada' })).toBeDisabled();

  await table.getByRole('checkbox', { name: 'Select Grace' }).focus();
  await page.keyboard.press('Space');
  await expect(table.getByRole('checkbox', { name: 'Select Grace' })).toBeChecked();
  await expect(all).toBeChecked({ indeterminate: true });
  await expect(table.getByRole('cell', { name: 'Selected: 1' })).toBeVisible();

  await all.focus();
  await page.keyboard.press('Space');
  await expect(all).toBeChecked();
  await expect(table.getByRole('cell', { name: 'Selected: 6' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Nothing clicked');
  expect((await runAxeScan()).violations).toEqual([]);

  await page.keyboard.press('Space');
  await expect(table.getByRole('cell', { name: 'Selected: 0' })).toBeVisible();

  // `check` and `uncheck` fail when the checkbox does not change on the click itself.
  await all.check();
  await table.getByRole('checkbox', { name: 'Select Joan' }).uncheck();
  await expect(all).toBeChecked({ indeterminate: true });
  await expect(table.getByRole('cell', { name: 'Selected: 5' })).toBeVisible();
});

test('Table data gives assistive technology its names, roles and states', async ({ page }) => {
  await page.goto('/__zordon-tests__/table-data?initialState');
  await expect(page.getByRole('table', { name: 'Users' })).toMatchAriaSnapshot(`
    - table "Users":
      - caption: Users
      - rowgroup:
        - row:
          - columnheader "Select all rows":
            - checkbox "Select all rows" [checked=mixed]
          - columnheader "Details"
          - columnheader "Name":
            - button "Name"
          - columnheader "City":
            - button "City"
          - columnheader "Actions"
      - rowgroup:
        - row:
          - cell "Select Joan":
            - checkbox "Select Joan" [checked=false]
          - cell "Details of Joan":
            - button "Details of Joan" [expanded]
          - rowheader "Joan"
          - cell "London"
          - cell "Edit Joan":
            - button "Edit Joan"
        - row:
          - cell "Joan lives in London."
        - row:
          - cell "Select Grace":
            - checkbox "Select Grace" [checked]
          - cell "Details of Grace":
            - button "Details of Grace" [expanded=false]
          - rowheader "Grace"
          - cell "New York"
          - cell "Edit Grace":
            - button "Edit Grace"
        - row:
          - cell "Select Ada":
            - checkbox "Select Ada" [disabled]
          - cell
          - rowheader "Ada"
          - cell "London"
          - cell "Edit Ada":
            - button "Edit Ada"
      - rowgroup:
        - row:
          - 'cell "Total: 7. Selected: 1"'
  `);
});

test('Table data expands a row without changing the stripes', async ({ page, runAxeScan }) => {
  const table = page.getByRole('table', { name: 'Users' });
  const stripes = () =>
    table
      .locator('tbody > tr:has(> th)')
      .evaluateAll(rows => rows.map(row => getComputedStyle(row).backgroundColor));
  const before = await stripes();
  for (let index = 1; index < before.length; index++)
    expect(before[index]).not.toBe(before[index - 1]);
  await expect(table.getByRole('button', { name: 'Details of Ada' })).toHaveCount(0);

  for (const [name, row] of [
    ['Grace', 1],
    ['Joan', 2],
  ] as const) {
    const toggle = table.getByRole('button', { name: `Details of ${name}` });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toBeFocused();

    const details = table.getByRole('row', { name: `${name} lives in` });
    await expect(details).toHaveCSS('background-color', before[row]);
    const [outer, inner] = [await table.boundingBox(), await details.boundingBox()];
    expect(Math.round(inner!.width)).toBe(Math.round(outer!.width));
    expect(await stripes()).toEqual(before);
  }
  await expect(table.locator('tr[data-expanded]')).toHaveCount(2);
  expect((await runAxeScan()).violations).toEqual([]);

  await page.keyboard.press('Space');
  await expect(table.getByRole('row', { name: 'Joan lives in' })).toHaveCount(0);
  expect(await stripes()).toEqual(before);
});

test('Table data hides a responsive column in the header and the body', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Users' });
  await expect(table.getByRole('columnheader', { name: 'City' })).toBeVisible();
  await expect(table.getByRole('cell', { name: 'London' }).first()).toBeVisible();

  await page.setViewportSize({ width: 600, height: 800 });

  await expect(table.getByRole('columnheader')).toHaveText(['', 'Details', 'Name', 'Actions']);
  await expect(table.getByRole('cell', { name: 'London' })).toHaveCount(0);
});

for (const owner of pinnedOwners) {
  for (const direction of ['ltr', 'rtl'] as const) {
    test(`Table data pins only the row headers and their column header (${owner}, ${direction})`, async ({
      page,
    }) => {
      if (direction === 'rtl') await page.getByRole('button', { name: 'Toggle direction' }).click();
      const scroller = page.getByRole('region', { name: `Pinned by ${owner}` });

      for (const section of ['thead', 'tbody', 'tfoot'])
        expect(await scrollUnder(scroller, `${section} input`, `${section} th`), section).toEqual({
          overlaps: true,
          pinnedOnTop: true,
        });

      const layout = await scroller.evaluate((element, rtl) => {
        const edge = (item: Element) => {
          const box = item.getBoundingClientRect();
          return Math.round(rtl ? box.right : box.left);
        };
        const view = element.getBoundingClientRect();
        const width = (element as HTMLElement).offsetWidth;
        const row = (css: string) => [...element.querySelector(css)!.children].map(edge);
        return {
          scrolled: element.scrollLeft !== 0,
          start: Math.round(rtl ? view.left + element.clientLeft + element.clientWidth : view.left),
          gutter: width - element.clientWidth,
          header: row('thead tr'),
          body: row('tbody tr'),
          footer: row('tfoot tr'),
        };
      }, direction === 'rtl');
      expect(layout.scrolled).toBe(true);
      expect(layout.header).toEqual(layout.body);
      expect(layout.footer).toEqual(layout.body);
      // Right-to-left scrollers can put the scrollbar on either side.
      expect(Math.abs(layout.body[0] - layout.start)).toBeLessThanOrEqual(
        direction === 'rtl' ? layout.gutter : 0,
      );
    });
  }

  test(`Table data keeps the pinned header corner above pinned cells (${owner})`, async ({
    page,
  }) => {
    const scroller = page.getByRole('region', { name: `Pinned by ${owner}` });

    const result = await scroller.evaluate(element => {
      const corner = element.querySelector('thead th')!;
      const cell = element.querySelector('tbody tr:nth-child(2) th')!;
      const middle = (item: Element) => {
        const box = item.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      };
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
      element.scrollTop += middle(cell).y - middle(corner).y;
      const point = middle(cell);
      const box = corner.getBoundingClientRect();
      return {
        overlaps: point.y > box.top && point.y < box.bottom,
        cornerOnTop: corner.contains(document.elementFromPoint(point.x, point.y)),
      };
    });

    expect(result).toEqual({ overlaps: true, cornerOnTop: true });
  });
}
