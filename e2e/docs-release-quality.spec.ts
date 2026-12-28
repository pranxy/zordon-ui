import { expect, test, type Page } from '@playwright/test';

const canonicalOrigin = 'https://docs.example.test';

const routeMatrix = [
  { path: '/', heading: 'daisyUI components, the Angular way.', status: 200 },
  { path: '/docs/installation', heading: 'Installation', status: 200 },
  { path: '/docs/themes', heading: 'Themes & dark mode', status: 200 },
  { path: '/docs/tokens', heading: 'Design tokens', status: 200 },
  { path: '/components/button', heading: 'Button', status: 200 },
  { path: '/components/dropdown', heading: 'Dropdown', status: 200 },
  { path: '/components/kbd', heading: 'Kbd', status: 200 },
  { path: '/components/fab', heading: 'FAB / Speed Dial', status: 200 },
  { path: '/components/modal', heading: 'Modal', status: 200 },
  { path: '/components/theme-controller', heading: 'Theme Controller', status: 200 },
  { path: '/components/swap', heading: 'Swap', status: 200 },
  { path: '/components/accordion', heading: 'Accordion', status: 200 },
  { path: '/components/avatar', heading: 'Avatar', status: 200 },
  { path: '/components/aura', heading: 'Aura', status: 200 },
  { path: '/components/badge', heading: 'Badge', status: 200 },
  { path: '/components/card', heading: 'Card', status: 200 },
  { path: '/components/chat-bubble', heading: 'Chat Bubble', status: 200 },
  { path: '/components/countdown', heading: 'Countdown', status: 200 },
  { path: '/components/diff', heading: 'Diff', status: 200 },
  { path: '/components/hover-3d', heading: 'Hover 3D Card', status: 200 },
  { path: '/components/hover-gallery', heading: 'Hover Gallery', status: 200 },
  { path: '/components/list', heading: 'List', status: 200 },
  { path: '/components/stat', heading: 'Stat', status: 200 },
  { path: '/components/status', heading: 'Status', status: 200 },
  { path: '/components/table', heading: 'Table', status: 200 },
  { path: '/components/text-rotate', heading: 'Text Rotate', status: 200 },
  { path: '/components/timeline', heading: 'Timeline', status: 200 },
  { path: '/components/divider', heading: 'Divider', status: 200 },
  { path: '/components/drawer', heading: 'Drawer', status: 200 },
  { path: '/components/footer', heading: 'Footer', status: 200 },
  { path: '/components/hero', heading: 'Hero', status: 200 },
  { path: '/components/indicator', heading: 'Indicator', status: 200 },
  { path: '/components/join', heading: 'Join', status: 200 },
  { path: '/components/mask', heading: 'Mask', status: 200 },
  { path: '/components/stack', heading: 'Stack', status: 200 },
  { path: '/components/browser-mockup', heading: 'Browser Mockup', status: 200 },
  { path: '/components/code-mockup', heading: 'Code Mockup', status: 200 },
  { path: '/components/carousel', heading: 'Carousel', status: 200 },
  { path: '/components/collapse', heading: 'Collapse', status: 200 },
  { path: '/components/breadcrumbs', heading: 'Breadcrumbs', status: 200 },
  { path: '/components/dock', heading: 'Dock', status: 200 },
  { path: '/components/link', heading: 'Link', status: 200 },
  { path: '/components/navbar', heading: 'Navbar', status: 200 },
  { path: '/components/pagination', heading: 'Pagination', status: 200 },
  { path: '/components/steps', heading: 'Steps', status: 200 },
  { path: '/components/tabs', heading: 'Tabs', status: 200 },
  { path: '/components/megamenu', heading: 'Megamenu', status: 200 },
  { path: '/components/menu', heading: 'Menu', status: 200 },
  { path: '/components/calendar', heading: 'Calendar', status: 200 },
  { path: '/components/checkbox', heading: 'Checkbox', status: 200 },
  { path: '/components/radio', heading: 'Radio', status: 200 },
  { path: '/components/range', heading: 'Range', status: 200 },
  { path: '/components/rating', heading: 'Rating', status: 200 },
  { path: '/components/select', heading: 'Select', status: 200 },
  { path: '/components/text-input', heading: 'Text Input', status: 200 },
  { path: '/components/textarea', heading: 'Textarea', status: 200 },
  { path: '/components/toggle', heading: 'Toggle', status: 200 },
  { path: '/components/alert', heading: 'Alert', status: 200 },
  { path: '/components/loading', heading: 'Loading', status: 200 },
  { path: '/components/progress', heading: 'Progress', status: 200 },
  { path: '/components/radial-progress', heading: 'Radial Progress', status: 200 },
  { path: '/components/skeleton', heading: 'Skeleton', status: 200 },
  { path: '/components/toast', heading: 'Toast', status: 200 },
  { path: '/components/tooltip', heading: 'Tooltip', status: 200 },
  { path: '/components/fieldset', heading: 'Fieldset', status: 200 },
  { path: '/components/file-input', heading: 'File Input', status: 200 },
  { path: '/components/filter', heading: 'Filter', status: 200 },
  { path: '/components/label', heading: 'Label', status: 200 },
  { path: '/components/validator', heading: 'Validator', status: 200 },
  { path: '/components/otp', heading: 'OTP', status: 200 },
  {
    path: '/foundations/typed-vocabularies',
    heading: 'Typed foundation vocabularies',
    status: 200,
  },
  { path: '/resources', heading: 'Resources', status: 200 },
  { path: '/not-a-public-documentation-route', heading: 'Page not found', status: 404 },
] as const;

const metadataRoutes = [
  {
    path: '/',
    title: 'Zordon UI',
    description: 'Zordon UI is an Angular component library built on daisyUI.',
  },
  {
    path: '/docs/installation',
    title: 'Installation | Zordon UI',
    description:
      'Install and configure Zordon UI for an Angular application using Tailwind CSS and daisyUI.',
  },
  {
    path: '/components/button',
    title: 'Button | Zordon UI',
    description: 'Button applies daisyUI appearance to a native action element.',
  },
  {
    path: '/foundations/typed-vocabularies',
    title: 'Typed foundation vocabularies | Zordon UI',
    description: 'Shared type-only vocabularies keep Zordon UI component APIs consistent.',
  },
  {
    path: '/resources',
    title: 'Resources | Zordon UI',
    description: 'Find Zordon UI roadmap, release, contribution, and upstream resources.',
  },
] as const;

async function metaContent(page: Page, selector: string): Promise<string | null> {
  return page.locator(selector).getAttribute('content');
}

test('explicit public route matrix delivers meaningful HTML without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  try {
    for (const route of routeMatrix) {
      await test.step(route.path, async () => {
        const response = await page.goto(route.path);
        expect(response?.status()).toBe(route.status);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeVisible();
        await expect(page.locator('main')).not.toBeEmpty();
      });
    }
  } finally {
    await context.close();
  }
});

test('canonical pages deliver complete social metadata and truthful structured data', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  try {
    for (const route of metadataRoutes) {
      await test.step(route.path, async () => {
        await page.goto(route.path);
        const canonicalUrl = `${canonicalOrigin}${route.path}`;

        await expect(page).toHaveTitle(route.title);
        expect(await metaContent(page, 'meta[name="description"]')).toBe(route.description);
        expect(await metaContent(page, 'meta[name="robots"]')).toBe('index,follow');
        expect(await metaContent(page, 'meta[property="og:title"]')).toBe(route.title);
        expect(await metaContent(page, 'meta[property="og:description"]')).toBe(route.description);
        expect(await metaContent(page, 'meta[property="og:url"]')).toBe(canonicalUrl);
        expect(await metaContent(page, 'meta[name="twitter:card"]')).toBe('summary');
        expect(await metaContent(page, 'meta[name="twitter:title"]')).toBe(route.title);
        expect(await metaContent(page, 'meta[name="twitter:description"]')).toBe(route.description);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalUrl);

        const structuredData = JSON.parse(
          (await page.locator('script#docs-structured-data').textContent()) ?? '',
        ) as Record<string, unknown>;
        expect(structuredData['@context']).toBe('https://schema.org');

        if (route.path === '/') {
          expect(structuredData['@type']).toBe('SoftwareApplication');
          expect(structuredData['name']).toBe('Zordon UI');
          expect(structuredData['url']).toBe(canonicalUrl);
          expect(structuredData).not.toHaveProperty('aggregateRating');
          expect(structuredData).not.toHaveProperty('offers');
        } else {
          expect(structuredData['@type']).toBe('BreadcrumbList');
          const items = structuredData['itemListElement'] as Array<Record<string, unknown>>;
          expect(items.length).toBeGreaterThanOrEqual(2);
          expect(items.map(item => item['position'])).toEqual(items.map((_, index) => index + 1));
          expect(items[0]?.['item']).toBe(`${canonicalOrigin}/`);
          expect(items.at(-1)?.['item']).toBe(canonicalUrl);
        }
      });
    }
  } finally {
    await context.close();
  }
});

test('unknown routes omit canonical, social URL, and structured data', async ({ request }) => {
  const response = await request.get('/not-a-public-documentation-route');
  const html = await response.text();

  expect(response.status()).toBe(404);
  expect(html).toMatch(/<meta(?=[^>]*name="robots")(?=[^>]*content="noindex,nofollow")[^>]*>/);
  expect(html).not.toContain('rel="canonical"');
  expect(html).not.toContain('property="og:url"');
  expect(html).not.toContain('id="docs-structured-data"');
});

test('SSR HTML and hydration state remain within conservative response boundaries', async ({
  request,
}) => {
  const response = await request.get('/');
  const html = await response.text();
  const state = html.match(
    /<script(?=[^>]*type="application\/json")(?=[^>]*id="[^"]+-state")[^>]*>([\s\S]*?)<\/script>/,
  );

  expect(response.ok()).toBe(true);
  expect(Buffer.byteLength(html), 'SSR home HTML should stay below 200 KiB').toBeLessThanOrEqual(
    200 * 1024,
  );
  expect(state, 'the canonical origin hydration state should be present').not.toBeNull();
  expect(
    Buffer.byteLength(state?.[1] ?? ''),
    'serialized hydration state should stay below 4 KiB',
  ).toBeLessThanOrEqual(4 * 1024);
});

test('home does not request the Button reference page chunk until navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'the Angular way' })).toBeVisible();

  const homeScripts = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname)
      .filter(path => path.endsWith('.js')),
  );

  await page.locator('docs-footer a[href="/components/button"]').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Button' })).toBeVisible();

  const afterNavigationScripts = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname)
      .filter(path => path.endsWith('.js')),
  );
  const buttonOnlyScripts = afterNavigationScripts.filter(path => !homeScripts.includes(path));

  expect(
    buttonOnlyScripts,
    'navigating to Button should fetch at least one route-specific lazy chunk',
  ).not.toEqual([]);
});
