import { expect, test } from '@playwright/test';
import { indexableSitePages } from '../projects/docs/src/app/site-catalog';

const canonicalOrigin = 'https://docs.example.test';

test('delivers route-specific documentation HTML before JavaScript runs', async ({
  browser,
  request,
}) => {
  const response = await request.get('/docs/installation');
  const html = await response.text();

  expect(response.ok()).toBe(true);
  expect(html).toContain('Add Zordon UI to an Angular app in four steps.');
  expect(html).toContain('<title>Installation | Zordon UI</title>');
  expect(html).toContain('name="description" content="Install and configure Zordon UI');
  expect(html).toMatch(
    /<meta[^>]+name="robots"[^>]+content="index,follow"|<meta[^>]+content="index,follow"[^>]+name="robots"/,
  );
  expect(html).toMatch(
    new RegExp(
      `<link(?=[^>]*rel="canonical")(?=[^>]*href="${canonicalOrigin}/docs/installation")[^>]*>`,
    ),
  );
  expect(html).toMatch(
    /<meta(?=[^>]*property="og:title")(?=[^>]*content="Installation | Zordon UI")[^>]*>/,
  );
  expect(html).toMatch(
    /<meta(?=[^>]*property="og:description")(?=[^>]*content="Install and configure Zordon UI)[^>]*>/,
  );
  expect(html).toMatch(
    new RegExp(
      `<meta(?=[^>]*property="og:url")(?=[^>]*content="${canonicalOrigin}/docs/installation")[^>]*>`,
    ),
  );
  expect(html).toMatch(/ngh="\d+"/);

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/docs/installation');
  await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible();
  await context.close();
});

test('hydrates the server-rendered documentation without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible();

  expect(errors).toEqual([]);
});

test('publishes robots and sitemap output from the indexable catalogue', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  const sitemap = await request.get('/sitemap.xml');

  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toBe(
    `User-agent: *\nAllow: /\nSitemap: ${canonicalOrigin}/sitemap.xml\n`,
  );
  expect(sitemap.ok()).toBe(true);

  const sitemapText = await sitemap.text();
  const locations = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const expectedLocations = indexableSitePages().map(page => `${canonicalOrigin}${page.path}`);

  expect(locations).toEqual(expectedLocations);
  expect(new Set(locations).size).toBe(locations.length);
  expect(sitemapText).not.toContain(`${canonicalOrigin}/404`);
});

test('returns an HTTP 404 with noindex metadata for an unknown route', async ({ request }) => {
  const response = await request.get('/definitely-not-a-documentation-page');
  const html = await response.text();

  expect(response.status()).toBe(404);
  expect(html).toContain('<title>Page not found | Zordon UI</title>');
  expect(html).toMatch(
    /<meta[^>]+name="robots"[^>]+content="noindex,nofollow"|<meta[^>]+content="noindex,nofollow"[^>]+name="robots"/,
  );
  expect(html).not.toContain('rel="canonical"');
  expect(html).not.toContain('property="og:url"');
});
