import { expect, test } from '@playwright/test';

test('skip link moves keyboard focus to the main documentation content', async ({ page }) => {
  await page.goto('/docs/installation');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await skipLink.press('Enter');

  await expect(page.locator('main')).toBeFocused();
});

test('desktop primary navigation exposes and updates the current page', async ({ page }) => {
  await page.goto('/');

  const primaryNavigation = page.getByRole('navigation', { name: 'Main' });
  const docsLink = primaryNavigation.getByRole('link', { name: 'Docs' });
  await expect(docsLink).toBeVisible();

  await docsLink.click();

  await expect(page).toHaveURL('/docs/installation');
  await expect(docsLink).toHaveAttribute('aria-current', 'page');
});

test('moved addresses redirect permanently', async ({ request }) => {
  const response = await request.get('/docs/getting-started', { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers()['location']).toBe('/docs/installation');
});

test('the phone menu opens the sidebar in a drawer and closes after navigating', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/components/button');
  await expect(page.getByRole('navigation', { name: 'Docs' })).toHaveCount(0);

  const menu = page.getByRole('button', { name: 'Open menu' });
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Menu' });
  const sidebar = drawer.getByRole('navigation', { name: 'Docs' });
  await expect(sidebar.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await sidebar.getByRole('link', { name: 'Installation' }).click();
  await expect(page).toHaveURL('/docs/installation');
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible();
});

test('the table of contents follows the section being read', async ({ page }) => {
  await page.goto('/components/button');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated');

  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link', { name: 'Components' })).toBeVisible();
  await expect(breadcrumb).toContainText('Button');

  const tableOfContents = page.getByRole('navigation', { name: 'On this page' });
  const current = tableOfContents.locator('[aria-current="location"]');
  await expect(current).toHaveText('Playground');

  await tableOfContents.getByRole('link', { name: 'Accessibility' }).click();
  await expect(page).toHaveURL('/components/button#accessibility');
  await expect(current).toHaveText('Accessibility');

  await page.locator('#sizes').evaluate(element => element.scrollIntoView());
  await expect(current).toHaveText('Sizes');
});

test('navigation scrolls to new pages, linked sections and back', async ({ page }) => {
  await page.goto('/components');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated');
  const scrollY = () => page.evaluate(() => window.scrollY);

  await page.getByRole('link', { name: /^Tooltip/ }).scrollIntoViewIfNeeded();
  const before = await scrollY();
  expect(before).toBeGreaterThan(300);
  await page.getByRole('link', { name: /^Tooltip/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tooltip' })).toBeVisible();
  await expect.poll(scrollY).toBe(0);

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible();
  await expect.poll(scrollY).toBe(before);

  await page.goto('/');
  await page.getByRole('link', { name: /^Feedback/ }).click();
  await expect(page).toHaveURL('/components#cat-feedback');
  await expect(page.getByRole('heading', { level: 2, name: 'Feedback' })).toBeInViewport();
});

test('search opens results with the keyboard and restores trigger focus when dismissed', async ({
  page,
}) => {
  await page.goto('/');

  const trigger = page.getByRole('button', { name: 'Search docs' });
  await trigger.click();

  const dialog = page.getByRole('dialog', { name: 'Search docs' });
  const search = dialog.getByRole('combobox', { name: 'Search docs' });
  await expect(search).toBeFocused();

  await search.fill('no result has these words');
  await expect(dialog.getByRole('option')).toHaveCount(0);
  await expect(dialog.getByRole('status')).toHaveText('0 results');
  await expect(dialog.getByText('No results for “no result has these words”.')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Control+K');
  await expect(search).toBeFocused();
  await search.fill('button');
  const selected = dialog.getByRole('option', { selected: true });
  await expect(selected).toContainText('Button');
  await page.keyboard.press('ArrowDown');
  await expect(selected).not.toContainText('button[zdButton]');
  await expect(search).toHaveAttribute(
    'aria-activedescendant',
    (await selected.getAttribute('id')) ?? '',
  );
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/components/button');
  await expect(dialog).toBeHidden();
});

test('the component index filters by selector, by daisyUI class and by category', async ({
  page,
}) => {
  await page.goto('/components');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated');
  const cards = page.locator('docs-component-card');
  const filter = page.getByRole('searchbox', { name: 'Filter components' });

  await filter.fill('zdTextInput');
  await expect(cards).toHaveCount(1);
  await expect(page.locator('docs-catalogue').getByRole('status')).toHaveText('1 component');
  await filter.fill('zzz');
  await expect(page.getByText('No components match “zzz”.')).toBeVisible();
  await filter.fill('');

  await page.getByRole('radio', { name: /^Feedback/ }).check({ force: true });
  await expect(page).toHaveURL('/components?category=feedback');
  await expect(cards).toHaveCount(7);
});

test('the theme picker restyles only its preview', async ({ page }) => {
  await page.goto('/docs/themes');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated');
  const preview = page.getByRole('group', { name: 'Theme preview' });
  await expect(preview).toHaveAttribute('data-theme', 'cupcake');

  await page.getByRole('radio', { name: 'cupcake' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(preview).toHaveAttribute('data-theme', 'retro');
  await expect(page.locator('pre').first()).toHaveText('<html data-theme="retro">');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('a first visit follows the system color scheme', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
  await context.close();
});

test('theme selection persists across reload without hydration errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'light');
  const lightBaseColor = await root.evaluate(element =>
    getComputedStyle(element).getPropertyValue('--color-base-100').trim(),
  );
  expect(lightBaseColor).not.toBe('');

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  const darkBaseColor = await root.evaluate(element =>
    getComputedStyle(element).getPropertyValue('--color-base-100').trim(),
  );
  expect(darkBaseColor).not.toBe('');
  expect(darkBaseColor).not.toBe(lightBaseColor);

  await page.reload();

  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect
    .poll(() =>
      root.evaluate(element =>
        getComputedStyle(element).getPropertyValue('--color-base-100').trim(),
      ),
    )
    .toBe(darkBaseColor);
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
  expect(errors).toEqual([]);
});
