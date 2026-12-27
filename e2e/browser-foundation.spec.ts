import { expect, test } from '@playwright/test';

import {
  applyZordonDocumentEnvironment,
  prepareZordonTestEnvironment,
  ZORDON_TEST_MEDIA_PROFILES,
} from './fixtures/environment';

test.beforeEach(async ({ page }) => {
  // The docs shell scrolls smoothly, which can move a target between the stability check and the click.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/browser');
  await expect(page.getByRole('heading', { name: 'Browser integration fixture' })).toBeVisible();
});

test('boots the Angular fixture without page errors', async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', error => pageErrors.push(error));

  await page.reload();
  await expect(page.getByTestId('browser-test-fixture')).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('configures deterministic theme, direction, viewport, motion, and forced-colors profiles', async ({
  page,
}) => {
  await prepareZordonTestEnvironment(page, 'mobile', {
    ...ZORDON_TEST_MEDIA_PROFILES.forcedColors,
    colorScheme: 'dark',
  });
  await page.goto('/__zordon-tests__/browser');
  await applyZordonDocumentEnvironment(page, { direction: 'rtl', theme: 'corporate' });

  await expect(page.getByRole('heading', { name: 'Browser integration fixture' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'corporate');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(
    await page.evaluate(() => ({
      colorScheme: matchMedia('(prefers-color-scheme: dark)').matches,
      direction: getComputedStyle(document.documentElement).direction,
      forcedColors: matchMedia('(forced-colors: active)').matches,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      viewport: { height: innerHeight, width: innerWidth },
    })),
  ).toEqual({
    colorScheme: true,
    direction: 'rtl',
    forcedColors: true,
    reducedMotion: true,
    viewport: { height: 844, width: 390 },
  });
});

test('moves focus in deterministic keyboard order', async ({ page }) => {
  const first = page.getByTestId('focus-first');
  const second = page.getByTestId('focus-second');

  await first.focus();
  await expect(first).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  expect(await second.evaluate(element => element.matches(':focus-visible'))).toBe(true);
});

test('keeps native Button hosts semantic while guarding loading and disabled-link activation', async ({
  page,
}) => {
  const pressed = page.getByTestId('button-pressed');
  const loading = page.getByTestId('button-loading');
  const loadingToggle = page.getByTestId('button-toggle-loading');
  const disabledLink = page.getByTestId('button-disabled-link');
  const buttonForm = page.getByTestId('button-form');
  const submit = page.getByTestId('button-submit');
  const reset = page.getByTestId('button-reset');
  const nativeValue = page.getByTestId('button-native-value');

  const nativeButton = page.getByTestId('focus-first');
  await nativeButton.click();
  const nativePointerFocus = await nativeButton.evaluate(el => el === document.activeElement);
  await expect(pressed).toHaveAttribute('aria-pressed', 'false');
  await pressed.click();
  await expect(pressed).toHaveAttribute('aria-pressed', 'true');
  expect(await pressed.evaluate(el => el === document.activeElement)).toBe(nativePointerFocus);

  await expect(disabledLink).toHaveAttribute('href', '#button-link-target');
  await expect(disabledLink).toHaveAttribute('aria-disabled', 'true');
  await disabledLink.focus();
  await page.keyboard.press('Enter');
  // The disabled guard stops the click before consumer handlers too.
  await expect(page.getByTestId('button-link-clicks')).toHaveText('Link clicks: 0');
  await expect(page).not.toHaveURL(/#button-link-target$/);

  await loadingToggle.click();
  await expect(loading).toHaveAttribute('aria-disabled', 'true');
  await expect(loading).toHaveClass(/btn-disabled/);
  await loading.evaluate(element => {
    element.addEventListener(
      'click',
      event =>
        ((
          window as Window & { __zordonButtonLoadingDefaultPrevented?: boolean }
        ).__zordonButtonLoadingDefaultPrevented = event.defaultPrevented),
      { once: true },
    );
  });
  await loading.focus();
  await loading.evaluate((element: HTMLButtonElement) => element.click());
  await expect(loading).toBeFocused();
  await expect(page.getByTestId('button-loading-clicks')).toHaveText('Loading clicks: 1');
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __zordonButtonLoadingDefaultPrevented?: boolean })
          .__zordonButtonLoadingDefaultPrevented,
    ),
  ).toBe(true);

  await submit.click();
  await expect(page.getByTestId('button-submit-count')).toHaveText('Button submits: 1');
  await buttonForm.evaluate((element: HTMLFormElement) => element.requestSubmit());
  await expect(page.getByTestId('button-submit-count')).toHaveText('Button submits: 2');

  await nativeValue.fill('changed');
  await reset.click();
  await expect(nativeValue).toHaveValue('hydrated');
});

test('keeps native Link navigation, Router current-route state, and unavailable guarding separate', async ({
  page,
}) => {
  const nativeLink = page.getByTestId('link-native');
  const routerLink = page.getByTestId('link-router');
  const disabledLink = page.getByTestId('link-disabled');
  const toggle = page.getByTestId('link-toggle');

  await expect(nativeLink).toHaveClass(/link/);
  await expect(nativeLink).toHaveClass(/link-hover/);
  await expect(nativeLink).toHaveAttribute('href', '#link-target');
  await expect(routerLink).toHaveClass(/is-current/);
  await expect(routerLink).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('link-external')).toHaveAttribute('target', '_blank');
  await expect(page.getByTestId('link-external')).toHaveAttribute('rel', 'noopener noreferrer');

  await expect(disabledLink).toHaveAttribute('aria-disabled', 'true');
  await disabledLink.focus();
  await page.keyboard.press('Enter');
  await expect(disabledLink).toBeFocused();
  // The disabled guard stops the click before consumer handlers too.
  await expect(page.getByTestId('link-clicks')).toHaveText('Link clicks: 0');
  await expect(page).not.toHaveURL(/#link-target$/);

  await toggle.click();
  await expect(disabledLink).not.toHaveAttribute('aria-disabled');
  await disabledLink.click();
  await expect(page).toHaveURL(/#link-target$/);
});

test('keeps Divider host semantics consumer-owned while applying its configured classes', async ({
  page,
}) => {
  const labeledDivider = page.getByTestId('divider-labeled');
  const thematicBreak = page.getByTestId('divider-hr');
  const decorativeDivider = page.getByTestId('divider-decorative');

  await expect(labeledDivider).toHaveClass(/divider/);
  await expect(labeledDivider).toHaveClass(/divider-primary/);
  await expect(labeledDivider).toHaveClass(/divider-horizontal/);
  await expect(labeledDivider).toHaveClass(/divider-end/);
  await expect(labeledDivider).not.toHaveAttribute('role');
  await expect(labeledDivider).not.toHaveAttribute('tabindex');

  await expect(thematicBreak).toHaveJSProperty('tagName', 'HR');
  await expect(thematicBreak).toHaveClass(/divider/);
  await expect(thematicBreak).toHaveClass(/divider-neutral/);
  await expect(thematicBreak).not.toHaveAttribute('role');
  await expect(thematicBreak).not.toHaveAttribute('tabindex');
  await expect(decorativeDivider).toHaveAttribute('aria-hidden', 'true');
  await expect(decorativeDivider).not.toHaveAttribute('role');
});

test('keeps native Label association ownership while applying label candidates', async ({
  page,
}) => {
  const explicitLabel = page.getByTestId('label-explicit');
  const implicitLabel = page.getByTestId('label-implicit');
  const floatingLabel = page.getByTestId('label-floating');

  await expect(explicitLabel).toHaveClass(/label/);
  await expect(explicitLabel).toHaveAttribute('for', 'label-email');
  await expect(explicitLabel).not.toHaveAttribute('role');
  await expect(implicitLabel.locator('input')).toHaveCount(1);
  await expect(floatingLabel).toHaveClass(/floating-label/);
  await expect(floatingLabel.getByText('Full name')).toBeVisible();
  await expect(floatingLabel.locator('input')).toHaveAttribute('placeholder', 'Full name');
});

test('keeps native Fieldset grouping and disabled ownership while applying candidates', async ({
  page,
}) => {
  const fieldset = page.getByTestId('fieldset-native');
  await expect(fieldset).toHaveClass(/fieldset/);
  await expect(fieldset).toHaveAttribute('disabled', '');
  await expect(fieldset.getByText('Delivery method')).toHaveClass(/fieldset-legend/);
  await expect(fieldset.getByText('Email', { exact: true })).toHaveClass(/fieldset-label/);
  await expect(fieldset).not.toHaveAttribute('role');
  await expect(fieldset.locator('#fieldset-method')).toBeDisabled();
  await expect(fieldset.locator('#fieldset-confirmation')).toBeDisabled();
  await expect(page.getByTestId('fieldset-legend-control')).toBeEnabled();
  await expect(page.getByTestId('fieldset-nested')).not.toHaveAttribute('disabled');
  await expect(fieldset.locator('#fieldset-method')).toHaveAttribute(
    'aria-describedby',
    'fieldset-help fieldset-error',
  );
  await expect(fieldset.locator('#fieldset-error')).toHaveAttribute('role', 'alert');
});

test('keeps consumer image semantics while applying Avatar candidates', async ({ page }) => {
  const group = page.getByTestId('avatar-group');
  const onlineAvatar = page.getByTestId('avatar-online');
  const placeholderAvatar = page.getByTestId('avatar-placeholder');

  await expect(group).toHaveClass(/avatar-group/);
  await expect(group).not.toHaveAttribute('role');
  await expect(onlineAvatar).toHaveClass(/avatar/);
  await expect(onlineAvatar).toHaveClass(/avatar-online/);
  await expect(onlineAvatar.locator('img')).toHaveAttribute('alt', 'Avery Chen');
  await expect(onlineAvatar).not.toHaveAttribute('role');
  await expect(placeholderAvatar).toHaveClass(/avatar/);
  await expect(placeholderAvatar).toHaveClass(/avatar-placeholder/);
  await expect(placeholderAvatar).toHaveClass(/avatar-offline/);
  await expect(placeholderAvatar).not.toHaveAttribute('role');
});

test('keeps Badge semantics and interaction consumer-owned while applying candidates', async ({
  page,
}) => {
  const status = page.getByTestId('badge-status');
  const action = page.getByTestId('badge-action');
  const dash = page.getByTestId('badge-dash');
  const dot = page.getByTestId('badge-dot');
  const ghost = page.getByTestId('badge-ghost');

  for (const token of ['badge', 'badge-success', 'badge-xl', 'badge-soft']) {
    await expect(status).toHaveClass(new RegExp(token));
  }
  await expect(status).toHaveAttribute('role', 'status');
  await expect(status).not.toHaveAttribute('tabindex');
  for (const token of ['badge', 'badge-primary', 'badge-xs', 'badge-outline']) {
    await expect(action).toHaveClass(new RegExp(token));
  }
  await expect(action).toBeDisabled();
  await expect(action).not.toHaveAttribute('role');
  await expect(dash).toHaveClass(/badge-dash/);
  await expect(dash.getByText('Attention')).toBeVisible();
  await expect(dot).toHaveAttribute('aria-hidden', 'true');
  await expect(dot).not.toHaveAttribute('role');
  await expect(ghost).toHaveClass(/badge-ghost/);
});

test('keeps Card anatomy and selection semantics consumer-owned while applying candidates', async ({
  page,
}) => {
  const article = page.getByTestId('card-article');
  const selectable = page.getByTestId('card-selectable');
  const imageFull = page.getByTestId('card-image-full');

  for (const token of ['card', 'card-xl', 'card-border']) {
    await expect(article).toHaveClass(new RegExp(token));
  }
  await expect(article).not.toHaveAttribute('role');
  await expect(article).not.toHaveAttribute('tabindex');
  await expect(article.locator('figure img')).toHaveAttribute(
    'alt',
    'Purple geometric launch illustration',
  );
  await expect(article.getByRole('heading', { name: 'Launch report' })).toHaveClass(/card-title/);
  await expect(article.getByRole('button', { name: 'View report' })).toBeVisible();
  await expect(article.locator('[zdCardActions]')).toHaveClass(/card-actions/);

  for (const token of ['card', 'card-xs', 'card-dash', 'card-side']) {
    await expect(selectable).toHaveClass(new RegExp(token));
  }
  await expect(selectable).not.toHaveAttribute('role');
  await expect(selectable).not.toHaveAttribute('tabindex');
  await selectable.getByRole('radio').check();
  await expect(selectable.getByRole('radio')).toBeChecked();

  await expect(imageFull).toHaveClass(/card/);
  await expect(imageFull).toHaveClass(/image-full/);
  await expect(imageFull.locator('figure img')).toHaveAttribute('alt', 'Night forest landscape');
});

test('keeps Chat Bubble conversation semantics consumer-owned while applying candidates', async ({
  page,
}) => {
  const start = page.getByTestId('chat-start');
  const end = page.getByTestId('chat-end');
  const error = page.getByTestId('chat-error');
  await expect(start).toHaveClass(/chat-start/);
  await expect(start).not.toHaveAttribute('role');
  await expect(start.locator('img')).toHaveAttribute('alt', 'Ava Chen');
  await expect(start.locator('time')).toHaveAttribute('datetime', '2026-09-01T10:45');
  await expect(start.locator('[zdChatBubble]')).toHaveClass(/chat-bubble-primary/);
  await expect(start.locator('[zdChatFooter]')).toHaveText('Delivered');
  await expect(end).toHaveClass(/chat-end/);
  await expect(end.locator('[zdChatBubble]')).toHaveClass(/chat-bubble-success/);
  await expect(error.locator('[zdChatBubble]')).toHaveClass(/chat-bubble-error/);
  await expect(error.locator('[zdChatFooter]')).toHaveText(/Not delivered/);
});

test('keeps Carousel scrolling and list semantics consumer-owned while applying candidates', async ({
  page,
}) => {
  const horizontal = page.getByTestId('carousel-horizontal');
  const vertical = page.getByTestId('carousel-vertical');

  await expect(horizontal).toHaveClass(/carousel/);
  await expect(horizontal).toHaveClass(/carousel-center/);
  await expect(horizontal).not.toHaveAttribute('role');
  await expect(horizontal).toHaveAttribute('tabindex', '0');
  await expect(horizontal).toHaveAttribute('aria-label', 'Featured articles');
  await expect(horizontal.locator('[zdCarouselItem]')).toHaveCount(2);
  await expect(horizontal.locator('[zdCarouselItem]').first()).toHaveClass(/carousel-item/);
  await expect(horizontal.locator('[zdCarouselItem]').first()).toHaveJSProperty('tagName', 'LI');

  await expect(vertical).toHaveClass(/carousel/);
  await expect(vertical).toHaveClass(/carousel-vertical/);
  await expect(vertical).toHaveClass(/carousel-end/);
  await expect(vertical).not.toHaveAttribute('role');
  await expect(vertical).toHaveAttribute('tabindex', '0');
  expect(await horizontal.evaluate(element => getComputedStyle(element).scrollSnapType)).toContain(
    'x',
  );
  expect(await vertical.evaluate(element => getComputedStyle(element).scrollSnapType)).toContain(
    'y',
  );
});

test('keeps Collapse disclosure semantics consumer-owned while applying candidates', async ({
  page,
}) => {
  const details = page.getByTestId('collapse-details');
  const checkbox = page.getByTestId('collapse-checkbox');
  await expect(details).toHaveClass(/collapse-arrow/);
  await expect(details).not.toHaveAttribute('role');
  await expect(details.locator('summary')).toHaveClass(/collapse-title/);
  await expect(details.locator('[zdCollapseContent]')).toHaveClass(/collapse-content/);
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open', '');
  await expect(checkbox).toHaveClass(/collapse-plus/);
  await expect(checkbox).toHaveClass(/collapse-close/);
  await expect(checkbox.locator('input[type=checkbox]')).not.toBeChecked();
});

test('keeps Kbd text and shortcut semantics consumer-owned while applying candidates', async ({
  page,
}) => {
  const inline = page.getByTestId('kbd-inline');
  const combination = page.getByTestId('kbd-combination');
  const extraLarge = page.getByTestId('kbd-xl');

  await expect(inline).toHaveJSProperty('tagName', 'KBD');
  await expect(inline).toHaveClass(/kbd/);
  await expect(inline).toHaveClass(/kbd-xs/);
  await expect(inline).not.toHaveAttribute('role');
  await expect(inline).not.toHaveAttribute('tabindex');
  await expect(combination).toHaveAttribute('aria-label', 'Control plus Shift plus Delete');
  await expect(extraLarge).toHaveClass(/kbd-xl/);
  await expect(extraLarge).toHaveAttribute('aria-hidden', 'true');
});

test('keeps Status labeling consumer-owned while applying candidates', async ({ page }) => {
  const status = page.getByTestId('status-online');
  await expect(status).toHaveClass(/status-success/);
  await expect(status).toHaveClass(/status-xl/);
  await expect(status).toHaveAttribute('aria-label', 'Service online');
  await expect(status).toHaveAttribute('role', 'img');
  await expect(status).not.toHaveAttribute('tabindex');
});

test('keeps Countdown values and labeling consumer-owned while applying its wrapper', async ({
  page,
}) => {
  const countdown = page.getByTestId('countdown-remaining');
  const value = countdown.locator('span');

  await expect(countdown).toHaveClass(/countdown/);
  await expect(countdown).toHaveAttribute('role', 'img');
  await expect(countdown).toHaveAttribute('aria-label', '59 seconds remaining');
  await expect(countdown).not.toHaveAttribute('tabindex');
  await expect(value).toHaveAttribute('aria-hidden', 'true');
  await expect(value).toHaveCSS('--value', '59');
  await expect(value).toHaveText('59');
});

test('keeps Diff semantics and native focusability consumer-owned while applying documented parts', async ({
  page,
}) => {
  const diff = page.getByTestId('diff-example');
  await expect(diff).toHaveJSProperty('tagName', 'FIGURE');
  await expect(diff).toHaveClass(/diff/);
  await expect(diff).toHaveAttribute('tabindex', '0');
  await expect(page.getByTestId('diff-before')).toHaveClass(/diff-item-1/);
  await expect(page.getByTestId('diff-before')).toHaveAttribute('tabindex', '0');
  await expect(page.getByTestId('diff-after')).toHaveClass(/diff-item-2/);
  await expect(page.getByTestId('diff-resizer')).toHaveClass(/diff-resizer/);
  await expect(page.getByTestId('diff-resizer')).not.toHaveAttribute('role');
});

test('keeps Hover 3D activation and hover zones consumer-owned while applying its wrapper', async ({
  page,
}) => {
  const hover3d = page.getByTestId('hover-3d-example');
  await expect(hover3d).toHaveJSProperty('tagName', 'A');
  await expect(hover3d).toHaveClass(/hover-3d/);
  await expect(hover3d).toHaveAttribute('href', '#hover-3d-target');
  await expect(hover3d.locator(':scope > div')).toHaveCount(8);
  await expect(hover3d.locator(':scope > div').first()).toHaveAttribute('aria-hidden', 'true');
});

test('keeps Hover Gallery media and semantics consumer-owned while applying its wrapper', async ({
  page,
}) => {
  const hoverGallery = page.getByTestId('hover-gallery-example');
  await expect(hoverGallery).toHaveJSProperty('tagName', 'FIGURE');
  await expect(hoverGallery).toHaveClass(/hover-gallery/);
  await expect(hoverGallery.locator(':scope > img')).toHaveCount(3);
  await expect(hoverGallery.locator(':scope > img').first()).toHaveAttribute(
    'alt',
    'Blue product angle',
  );
  await expect(hoverGallery).not.toHaveAttribute('role');
});

test('keeps List semantics and action ownership native while applying documented parts', async ({
  page,
}) => {
  const list = page.getByTestId('list-example');
  const row = page.getByTestId('list-row-example');
  await expect(list).toHaveJSProperty('tagName', 'UL');
  await expect(list).toHaveClass(/list/);
  await expect(list).toHaveAttribute('aria-label', 'Recently played tracks');
  await expect(list).not.toHaveAttribute('role');
  await expect(row).toHaveJSProperty('tagName', 'LI');
  await expect(row).toHaveClass(/list-row/);
  await expect(row.locator('[zdListColGrow]')).toHaveClass(/list-col-grow/);
  await expect(row.locator('[zdListColWrap]')).toHaveClass(/list-col-wrap/);
  await expect(row.getByRole('button', { name: 'Play Moonlit Drive' })).toBeVisible();
});

test('keeps Table semantics native while applying documented size and layout candidates', async ({
  page,
}) => {
  const table = page.getByTestId('table-example');
  await expect(table).toHaveJSProperty('tagName', 'TABLE');
  for (const token of ['table', 'table-sm', 'table-zebra', 'table-pin-rows']) {
    await expect(table).toHaveClass(new RegExp(token));
  }
  await expect(table).not.toHaveAttribute('role');
  await expect(table.locator('caption')).toHaveText('Monthly deployments');
  await expect(table.getByRole('columnheader', { name: 'Month' })).toBeVisible();
  await expect(table.getByRole('rowheader', { name: 'September' })).toBeVisible();
});

test('keeps Text Rotate words and announcement policy consumer-owned', async ({ page }) => {
  const textRotate = page.getByTestId('text-rotate-example');
  await expect(textRotate).toHaveJSProperty('tagName', 'SPAN');
  await expect(textRotate).toHaveClass(/text-rotate/);
  await expect(textRotate.locator(':scope > span > span')).toHaveCount(3);
  await expect(textRotate).not.toHaveAttribute('role');
  await expect(textRotate).not.toHaveAttribute('aria-live');
});

test('keeps Timeline event semantics consumer-owned while applying documented parts', async ({
  page,
}) => {
  const timeline = page.getByTestId('timeline-example');
  await expect(timeline).toHaveJSProperty('tagName', 'OL');
  await expect(timeline).toHaveClass(/timeline-vertical/);
  await expect(timeline).toHaveAttribute('aria-label', 'Release history');
  await expect(timeline.locator('[zdTimelineStart]')).toHaveClass(/timeline-start/);
  await expect(timeline.locator('[zdTimelineEnd]')).toHaveClass(/timeline-end/);
});

test('keeps Stack host semantics consumer-owned while applying documented alignment', async ({
  page,
}) => {
  const stack = page.getByTestId('stack-example');
  await expect(stack).toHaveJSProperty('tagName', 'SECTION');
  await expect(stack).toHaveClass(/stack-top/);
  await expect(stack).toHaveClass(/stack-end/);
  await expect(stack).toHaveAttribute('aria-label', 'Stacked release cards');
  await expect(stack).not.toHaveAttribute('role');
});

test('keeps Footer landmark semantics consumer-owned while applying documented classes', async ({
  page,
}) => {
  const footer = page.getByTestId('footer-example');
  await expect(footer).toHaveJSProperty('tagName', 'FOOTER');
  await expect(footer).toHaveClass(/footer-horizontal/);
  await expect(footer).toHaveClass(/footer-center/);
  await expect(footer.getByRole('navigation')).toHaveAccessibleName('Fixture company links');
  await expect(footer.locator('[zdFooterTitle]')).toHaveClass(/footer-title/);
});

test('keeps Hero section semantics consumer-owned while applying documented parts', async ({
  page,
}) => {
  const hero = page.getByTestId('hero-example');
  await expect(hero).toHaveJSProperty('tagName', 'SECTION');
  await expect(hero).toHaveClass(/hero/);
  await expect(hero.locator('[zdHeroContent]')).toHaveClass(/hero-content/);
  await expect(hero.locator('[zdHeroOverlay]')).toHaveClass(/hero-overlay/);
  await expect(hero).not.toHaveAttribute('role');
});

test('keeps Indicator wrapper and item semantics consumer-owned while applying logical placement', async ({
  page,
}) => {
  const indicator = page.getByTestId('indicator-example');
  const item = indicator.locator('[zdIndicatorItem]');

  await expect(indicator).toHaveJSProperty('tagName', 'DIV');
  await expect(indicator).toHaveClass(/indicator/);
  await expect(item).toHaveClass(/indicator-item/);
  await expect(item).toHaveClass(/indicator-end/);
  await expect(item).toHaveClass(/indicator-top/);
  await expect(indicator).not.toHaveAttribute('role');
  await expect(indicator.getByRole('button', { name: 'Inbox' })).toBeVisible();
});

test('keeps Join navigation semantics consumer-owned while applying direction and items', async ({
  page,
}) => {
  const join = page.getByTestId('join-example');
  await expect(join).toHaveJSProperty('tagName', 'NAV');
  await expect(join).toHaveClass(/join/);
  await expect(join).toHaveClass(/join-vertical/);
  await expect(join.locator('[zdJoinItem]')).toHaveCount(2);
  await expect(join.locator('[zdJoinItem]').first()).toHaveClass(/join-item/);
  await expect(join).not.toHaveAttribute('role');
});

test('keeps Mask image semantics consumer-owned while applying its shape', async ({ page }) => {
  const mask = page.getByTestId('mask-example');
  await expect(mask).toHaveJSProperty('tagName', 'IMG');
  await expect(mask).toHaveClass(/mask-circle/);
  await expect(mask).toHaveAttribute('alt', 'Avery Chen');
});

test('keeps Stat semantics consumer-owned while applying its documented anatomy', async ({
  page,
}) => {
  const stats = page.getByTestId('stat-example');
  await expect(stats).toHaveJSProperty('tagName', 'SECTION');
  await expect(stats).toHaveClass(/stats-vertical/);
  await expect(stats.locator('[zdStatValue]')).toHaveClass(/stat-value/);
  await expect(stats).toHaveAttribute('aria-label', 'Account summary');
});

test('keeps Checkbox native semantics and state ownership while applying its documented classes', async ({
  page,
}) => {
  const checkbox = page.getByTestId('checkbox-example');
  await expect(checkbox).toHaveJSProperty('tagName', 'INPUT');
  await expect(checkbox).toHaveAttribute('type', 'checkbox');
  await expect(checkbox).toHaveClass(/checkbox-primary/);
  await expect(checkbox).toHaveClass(/checkbox-lg/);
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
});

test('keeps Radio grouping, keyboard navigation, and native state ownership while applying its documented classes', async ({
  page,
}) => {
  const starter = page.getByTestId('radio-starter');
  const pro = page.getByTestId('radio-pro');
  await expect(starter).toHaveAttribute('type', 'radio');
  await expect(starter).toHaveClass(/radio-primary/);
  await expect(starter).toHaveClass(/radio-lg/);
  await expect(starter).toBeChecked();
  await starter.focus();
  await page.keyboard.press('ArrowRight');
  await expect(pro).toBeChecked();
  await expect(starter).not.toBeChecked();
});

test('keeps Filter selection and reset behavior native while applying documented classes', async ({
  page,
}) => {
  // Focus-driven smooth scrolling can move Reset between pointer down and up in WebKit.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const filter = page.getByTestId('filter-example');
  const all = page.getByTestId('filter-all');
  const open = page.getByTestId('filter-open');
  await expect(filter).toHaveClass(/filter/);
  await expect(all).toHaveClass(/filter-reset/);
  await expect(open).toHaveClass(/btn-primary/);
  await expect(all).toBeChecked();
  await open.focus();
  await page.keyboard.press('Space');
  await expect(open).toBeChecked();
  await page.getByTestId('filter-reset').click();
  await expect(all).toBeChecked();
  await expect(open).not.toBeChecked();
});

test('keeps Range bounds, keyboard behavior, and values native while applying documented classes', async ({
  page,
}) => {
  const range = page.getByTestId('range-example');
  await expect(range).toHaveClass(/range-primary/);
  await expect(range).toHaveClass(/range-lg/);
  await range.focus();
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('6');
  await page.keyboard.press('End');
  await expect(range).toHaveValue('10');
  await expect(page.getByTestId('range-vertical')).toHaveClass(/range-vertical/);
});

test('keeps Rating selection and keyboard behavior native while applying documented classes', async ({
  page,
}) => {
  // The docs shell scrolls smoothly, and a click sent during that scroll can miss its target.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rating = page.getByTestId('rating-example');
  const stars = rating.locator('input[type="radio"]');
  await expect(rating).toHaveClass(/rating-lg/);
  await expect(page.getByTestId('rating-clear')).toHaveClass(/rating-hidden/);
  await expect(stars.nth(3)).toBeChecked();
  await stars.nth(3).focus();
  await page.keyboard.press('ArrowRight');
  await expect(stars.nth(4)).toBeChecked();
  await page.getByTestId('rating-clear').check();
  await expect(page.getByTestId('rating-clear')).toBeChecked();
});

test('keeps Select values, multiple options, and keyboard behavior native while applying documented classes', async ({
  page,
}) => {
  const select = page.getByTestId('select-example');
  await expect(select).toHaveClass(/select-primary/);
  await expect(select).toHaveClass(/select-lg/);
  await expect(select).toHaveValue('staging');
  await select.focus();
  await page.keyboard.press('End');
  await expect(select).toHaveValue('production');
  await select.selectOption('development');
  await expect(select).toHaveValue('development');
  const multiple = page.getByTestId('select-multiple');
  await expect(multiple).toHaveAttribute('multiple', '');
  await expect(multiple.locator('optgroup')).toHaveCount(2);
  await expect(multiple).toHaveValues(['eu']);
});

test('keeps Text Input types, values, and keyboard behavior native while applying documented classes', async ({
  page,
}) => {
  const input = page.getByTestId('text-input-example');
  await expect(input).toHaveAttribute('type', 'email');
  await expect(input).toHaveClass(/input-primary/);
  await expect(input).toHaveClass(/input-lg/);
  await expect(input).toHaveValue('person@example.com');
  await input.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('updated@example.com');
  await expect(input).toHaveValue('updated@example.com');
  await expect(page.getByTestId('text-input-password')).toHaveAttribute('type', 'password');
});

test('keeps Textarea rows, constraints, values, and keyboard behavior native while applying documented classes', async ({
  page,
}) => {
  const textarea = page.getByTestId('textarea-example');
  await expect(textarea).toHaveClass(/textarea-primary/);
  await expect(textarea).toHaveClass(/textarea-lg/);
  await expect(textarea).toHaveAttribute('rows', '4');
  await expect(textarea).toHaveAttribute('maxlength', '280');
  await expect(textarea).toHaveValue('Initial release note');
  await textarea.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('Updated release note');
  await expect(textarea).toHaveValue('Updated release note');
});

test('keeps Toggle selection and keyboard behavior native while applying documented classes', async ({
  page,
}) => {
  const toggle = page.getByTestId('toggle-example');
  await expect(toggle).toHaveClass(/toggle-primary/);
  await expect(toggle).toHaveClass(/toggle-lg/);
  await expect(toggle).toBeChecked();
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).not.toBeChecked();
});

test('keeps Validator constraints and error text consumer-owned while applying documented classes', async ({
  page,
}) => {
  const validator = page.getByTestId('validator-example');
  await expect(validator).toHaveClass(/validator/);
  await expect(validator).toHaveAttribute('required', '');
  await expect(validator).toHaveAttribute('aria-describedby', 'validator-hint');
  await expect(page.locator('#validator-hint')).toHaveClass(/validator-hint/);
  expect(await validator.evaluate(input => (input as HTMLInputElement).checkValidity())).toBe(
    false,
  );
});

test('types OTP input, clears rejected characters, and preserves labelled native cells', async ({
  page,
}) => {
  const cells = page.getByTestId('otp-example').locator('input');
  await expect(cells).toHaveCount(4);
  await expect(cells.first()).toHaveAttribute('autocomplete', 'one-time-code');
  await cells.first().pressSequentially('x');
  await expect(cells.first()).toHaveValue('');
  await cells.first().pressSequentially('1234');
  for (let index = 0; index < 4; index++)
    await expect(cells.nth(index)).toHaveValue(String(index + 1));
});

test('keeps File Input selection and native attributes consumer-owned while applying modifiers', async ({
  page,
}) => {
  const input = page.getByTestId('file-input-example');
  await expect(input).toHaveJSProperty('tagName', 'INPUT');
  await expect(input).toHaveAttribute('type', 'file');
  await expect(input).toHaveAttribute('accept', 'image/png,image/jpeg');
  await expect(input).toHaveAttribute('multiple', '');
  await expect(input).toHaveClass(/file-input-primary/);
  await expect(input).toHaveClass(/file-input-lg/);
  await input.setInputFiles({
    name: 'profile.png',
    mimeType: 'image/png',
    buffer: Buffer.from('png'),
  });

  await expect(
    input.evaluate(element => ({
      length: (element as HTMLInputElement).files?.length,
      name: (element as HTMLInputElement).files?.item(0)?.name,
    })),
  ).resolves.toEqual({ length: 1, name: 'profile.png' });
  await expect(
    input.evaluate(element => (element as HTMLInputElement).value.endsWith('profile.png')),
  ).resolves.toBe(true);
});

test('keeps Browser Mockup semantics consumer-owned while applying its documented parts', async ({
  page,
}) => {
  const mockup = page.getByTestId('browser-mockup-example');
  await expect(mockup).toHaveJSProperty('tagName', 'SECTION');
  await expect(mockup).toHaveClass(/mockup-browser/);
  await expect(mockup.locator('[zdBrowserMockupToolbar]')).toHaveClass(/mockup-browser-toolbar/);
  await expect(mockup).toHaveAttribute('aria-label', 'Example browser');
});

test('keeps Code Mockup code semantics consumer-owned while applying its documented class', async ({
  page,
}) => {
  const mockup = page.getByTestId('code-mockup-example');
  await expect(mockup).toHaveJSProperty('tagName', 'SECTION');
  await expect(mockup).toHaveClass(/mockup-code/);
  await expect(mockup.locator('pre[data-prefix] code')).toHaveText('npm install @pranxy/zordon-ui');
  await expect(mockup).toHaveAttribute('aria-label', 'Install command');
});

test('keeps Aura decorative and removes its motion on a live reduced-motion change', async ({
  page,
}) => {
  const rainbowAura = page.getByTestId('aura-rainbow');
  const glowAura = page.getByTestId('aura-glow');

  await expect(rainbowAura).toHaveClass(/aura/);
  await expect(rainbowAura).toHaveClass(/aura-rainbow/);
  await expect(rainbowAura).toHaveClass(/aura-lg/);
  await expect(rainbowAura).toHaveAttribute('data-zd-aura', 'true');
  await expect(rainbowAura).not.toHaveAttribute('role');
  await expect(rainbowAura.getByRole('button', { name: 'Start free trial' })).toBeVisible();
  await expect(glowAura).toHaveClass(/aura-glow/);
  await expect(glowAura).toHaveClass(/aura-xs/);
  await expect(rainbowAura).toHaveCSS('padding-top', '2.5px');
  await expect(glowAura).toHaveCSS('padding-top', '0px');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect
    .poll(() => rainbowAura.evaluate(element => getComputedStyle(element).animationName))
    .toMatch(/(?:^|_)aura$/);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() => rainbowAura.evaluate(element => getComputedStyle(element).animationName))
    .toBe('none');
  await expect
    .poll(() =>
      rainbowAura.evaluate(element => getComputedStyle(element, '::before').animationName),
    )
    .toBe('none');
  await expect
    .poll(() => glowAura.evaluate(element => getComputedStyle(element, '::before').animationName))
    .toBe('none');
});

test('removes decorative motion without delaying the semantic state change', async ({ page }) => {
  const toggle = page.getByRole('button', { name: 'Toggle motion probe' });
  const probe = page.getByTestId('motion-probe');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await probe.evaluate(element => {
    element.addEventListener(
      'transitionrun',
      () => element.setAttribute('data-transition-running', 'true'),
      { once: true },
    );
  });
  await toggle.click();

  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(probe).toHaveAttribute('data-active', 'true');
  await expect(probe).toContainText('Motion is active');
  await expect(probe).toHaveAttribute('data-transition-running', 'true');
  expect(await probe.evaluate(element => getComputedStyle(element).transitionDuration)).toBe(
    '0.2s, 0.2s',
  );
  expect(await probe.evaluate(element => getComputedStyle(element).transform)).not.toBe('none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
    true,
  );
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(probe).toHaveAttribute('data-active', 'true');
  await expect(probe).toContainText('Motion is active');
  expect(await probe.evaluate(element => getComputedStyle(element).transitionDuration)).toBe('0s');
  expect(await probe.evaluate(element => getComputedStyle(element).transform)).toBe('none');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(probe).toContainText('Motion is inactive');
});

test('captures, wraps, monitors, and restores focus with supported CDK primitives', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'Open focus region' });
  const region = page.getByTestId('focus-trap-region');
  const first = page.getByTestId('focus-trap-first');
  const initial = page.getByTestId('focus-trap-initial');
  const add = page.getByTestId('focus-trap-add');
  const dynamic = page.getByTestId('focus-trap-dynamic');
  const disable = page.getByTestId('focus-trap-disable');
  const close = page.getByTestId('focus-trap-close');

  const nativeButton = page.getByTestId('focus-first');
  await nativeButton.click();
  const nativePointerFocus = await nativeButton.evaluate(el => el === document.activeElement);
  await trigger.focus();
  await trigger.press('Enter');
  await expect(region).toBeVisible();
  await expect(initial).toBeFocused();
  await expect(initial).toHaveClass(/cdk-program-focused/);

  await page.keyboard.press('Shift+Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();

  await initial.click();
  if (nativePointerFocus) await expect(initial).toHaveClass(/cdk-mouse-focused/);
  else {
    await expect(initial).not.toBeFocused();
    await expect(initial).not.toHaveClass(/cdk-focused/);
  }

  await add.focus();
  await add.press('Enter');
  await expect(dynamic).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(dynamic).toBeFocused();

  await disable.focus();
  await disable.press('Enter');
  await expect(dynamic).toBeDisabled();
  await add.focus();
  await page.keyboard.press('Tab');
  await expect(disable).toBeFocused();

  await close.click();
  await expect(region).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Test name')).toBeFocused();
});

test('closes an overlay with Escape and restores trigger focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Open test dialog' });
  const dialog = page.getByRole('dialog', { name: 'Test dialog' });

  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close test dialog' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('lets a native dialog cancel request be prevented before controlled close', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'Open test dialog' });
  const dialog = page.getByRole('dialog', { name: 'Test dialog' });

  await trigger.click();
  await page.getByRole('button', { name: 'Block next Escape' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('classifies CDK outside and Escape events without suppressing the outside action', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'Open dismissal fixture' });
  const outside = page.getByRole('button', { name: 'Outside action' });
  const overlay = page.getByTestId('dismissal-overlay');
  const inside = page.getByTestId('dismissal-inside');
  const veto = page.getByTestId('dismissal-veto');

  await trigger.click();
  await expect(overlay).toBeVisible();
  await inside.click();
  await expect(overlay).toBeVisible();

  await trigger.click();
  await expect(overlay).toBeVisible();
  await veto.focus();
  await page.keyboard.press('Escape');
  await expect(overlay).toBeVisible();
  await page.keyboard.press('Shift+Escape');
  await expect(overlay).toBeVisible();
  await veto.evaluate(element => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, key: 'Escape', repeat: true }),
    );
    element.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, isComposing: true, key: 'Escape' }),
    );
  });
  await expect(overlay).toBeVisible();

  await inside.focus();
  await page.keyboard.press('Escape');
  await expect(overlay).not.toBeVisible();

  await trigger.click();
  await inside.dispatchEvent('pointerdown');
  await outside.dispatchEvent('click');
  await expect(overlay).toBeVisible();
  await expect(page.getByTestId('outside-action-count')).toHaveText('1');
  await expect(page.getByTestId('outside-dismissal-count')).toHaveText('0');

  await outside.dispatchEvent('pointerdown');
  await outside.dispatchEvent('click');
  await expect(overlay).not.toBeVisible();
  await expect(page.getByTestId('outside-action-count')).toHaveText('2');
  await expect(page.getByTestId('outside-dismissal-count')).toHaveText('1');

  await outside.click();
  await expect(page.getByTestId('outside-action-count')).toHaveText('3');
  await expect(page.getByTestId('outside-dismissal-count')).toHaveText('1');
});

test('positions, repositions, themes, hosts, and cleans up the private overlay foundation', async ({
  page,
}) => {
  const origin = page.getByTestId('positioned-overlay-origin');
  const panel = page.getByTestId('positioned-overlay-panel');

  await origin.click();
  await expect(panel).toBeVisible();
  const pane = page.locator('.cdk-overlay-pane').filter({ has: panel });
  await expect(pane).toHaveClass(/zd-test-above/);
  await expect(pane).toHaveAttribute('data-theme', 'cupcake');
  await expect(pane.locator('xpath=..')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByTestId('positioned-overlay-direction')).toHaveText('ltr');
  const initial = await pane.boundingBox();
  const originBox = await origin.boundingBox();
  expect(initial).not.toBeNull();
  expect(originBox).not.toBeNull();
  expect(initial!.y + initial!.height).toBeLessThanOrEqual(originBox!.y + 1);
  expect(initial!.y).toBeGreaterThanOrEqual(8);
  expect(Math.abs(initial!.x - originBox!.x)).toBeLessThanOrEqual(1);
  await expect(page.locator('.cdk-overlay-backdrop')).toHaveCount(1);

  await page
    .getByTestId('toggle-positioned-direction')
    .evaluate((element: HTMLElement) => element.click());
  await expect(pane.locator('xpath=..')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByTestId('positioned-overlay-direction')).toHaveText('rtl');
  await expect
    .poll(async () => {
      const paneBox = await pane.boundingBox();
      const triggerBox = await origin.boundingBox();
      return Math.abs(paneBox!.x + paneBox!.width - (triggerBox!.x + triggerBox!.width));
    })
    .toBeLessThanOrEqual(1);

  await origin.evaluate(element => {
    element.style.bottom = '180px';
    document.dispatchEvent(new Event('scroll', { bubbles: true }));
  });
  await expect.poll(async () => (await pane.boundingBox())?.y).toBeLessThan(initial!.y - 40);
  await expect(pane).toHaveClass(/zd-test-below/);
  const movedPane = await pane.boundingBox();
  const movedOrigin = await origin.boundingBox();
  expect(movedPane!.y).toBeGreaterThanOrEqual(movedOrigin!.y + movedOrigin!.height - 1);

  await page.keyboard.press('Escape');
  await expect(panel).not.toBeVisible();
  await expect(page.getByTestId('positioned-close-reason')).toHaveText('escape');
  await expect(page.locator('.cdk-overlay-pane').filter({ has: panel })).toHaveCount(0);

  await origin.click();
  await expect(panel).toBeVisible();
  await expect(pane.locator('xpath=..')).toHaveAttribute('dir', 'rtl');
  await page
    .getByTestId('toggle-positioned-direction')
    .evaluate((element: HTMLElement) => element.click());
  await expect(pane.locator('xpath=..')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByTestId('positioned-overlay-direction')).toHaveText('ltr');
  await page.locator('.cdk-overlay-backdrop').click({ position: { x: 1, y: 1 } });
  await expect(panel).not.toBeVisible();
  await expect(page.getByTestId('positioned-close-reason')).toHaveText('backdrop');
  await expect(page.locator('.cdk-overlay-container > *')).toHaveCount(0);
});

test('keeps body scroll locked until the final blocking overlay closes and restores page state', async ({
  page,
}) => {
  await page.evaluate(() => {
    document.documentElement.classList.add('consumer-root-class');
    document.documentElement.style.scrollBehavior = 'auto';
    document.body.style.scrollBehavior = 'auto';
    window.scrollTo(0, 300);
    document.documentElement.style.scrollBehavior = 'smooth';
    document.body.style.scrollBehavior = 'smooth';
  });
  const initialScroll = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  const fixedBefore = await page.getByTestId('scroll-lock-fixed-reference').boundingBox();
  const centeredBefore = await page.getByTestId('scroll-lock-centered-reference').boundingBox();

  await page
    .getByTestId('open-scroll-lock-first')
    .evaluate((element: HTMLElement) => element.click());
  await expect(page.locator('html')).toHaveClass(/cdk-global-scrollblock/);
  const lockedScroll = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  await page
    .getByTestId('open-scroll-lock-second')
    .evaluate((element: HTMLElement) => element.click());
  await expect(page.getByTestId('scroll-lock-panel')).toHaveCount(2);
  await page.mouse.wheel(0, 500);
  expect(await page.evaluate(() => ({ x: scrollX, y: scrollY }))).toEqual(lockedScroll);

  await page
    .getByTestId('close-scroll-lock-first')
    .evaluate((element: HTMLElement) => element.click());
  await expect(page.locator('html')).toHaveClass(/cdk-global-scrollblock/);
  await expect(page.getByTestId('scroll-lock-panel')).toHaveCount(1);
  await page
    .getByTestId('scroll-lock-panel')
    .evaluate((element: HTMLElement) => (element.scrollTop = 300));
  await expect
    .poll(() => page.getByTestId('scroll-lock-panel').evaluate(element => element.scrollTop))
    .toBeGreaterThan(0);
  expect(await page.evaluate(() => ({ x: scrollX, y: scrollY }))).toEqual(lockedScroll);

  await page
    .getByTestId('close-scroll-lock-last')
    .evaluate((element: HTMLElement) => element.click());
  await expect(page.locator('html')).not.toHaveClass(/cdk-global-scrollblock/);
  await expect.poll(() => page.evaluate(() => ({ x: scrollX, y: scrollY }))).toEqual(initialScroll);
  await expect(page.locator('html')).toHaveClass(/consumer-root-class/);
  expect(await page.evaluate(() => document.documentElement.style.scrollBehavior)).toBe('smooth');
  expect(await page.evaluate(() => document.body.style.scrollBehavior)).toBe('smooth');
  const fixedAfter = await page.getByTestId('scroll-lock-fixed-reference').boundingBox();
  const centeredAfter = await page.getByTestId('scroll-lock-centered-reference').boundingBox();
  expect(Math.abs(fixedAfter!.x - fixedBefore!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(centeredAfter!.x - centeredBefore!.x)).toBeLessThanOrEqual(1);
  await expect(page.locator('.cdk-overlay-container > *')).toHaveCount(0);
});

test('honors native form validation and submits a value', async ({ page }) => {
  const input = page.getByLabel('Test name');
  const submit = page.getByRole('button', { name: 'Submit test form' });

  await submit.click();
  await expect(input).toBeFocused();
  expect(await input.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(
    true,
  );

  await input.fill('Zordon');
  await submit.click();
  await expect(page.getByTestId('submitted-name')).toHaveText('Zordon');
});

test('accepts one async action while pending and keeps retry, failure, and disabled ownership distinct', async ({
  page,
}) => {
  const start = page.getByTestId('async-action-start');
  const starts = page.getByTestId('async-action-starts');
  const status = page.getByTestId('async-action-status');

  await start.focus();
  await page
    .getByTestId('async-action-start-twice')
    .evaluate((element: HTMLButtonElement) => element.click());
  await expect(start).toBeFocused();
  await expect(start).toHaveAttribute('aria-disabled', 'true');
  await expect(starts).toHaveText('Accepted actions: 1');
  await expect(status).toHaveText('Saving request 1');

  await start.dispatchEvent('click');
  await page.keyboard.press('Enter');
  await expect(starts).toHaveText('Accepted actions: 1');

  await page.getByTestId('async-action-complete-oldest').click();
  await expect(status).toHaveText('Completed request 1');
  await expect(start).not.toHaveAttribute('aria-disabled');

  await start.click();
  await expect(starts).toHaveText('Accepted actions: 2');
  await page.getByTestId('async-action-fail').click();
  await expect(status).toHaveText('Request 2 failed');
  await expect(start).not.toHaveAttribute('aria-disabled');

  await start.click();
  await page.getByTestId('async-action-disable').click();
  await expect(start).toBeDisabled();
  await page.getByTestId('async-action-complete-oldest').click();
  await expect(status).toHaveText('Completed request 3');
  await expect(start).toBeDisabled();
});

test('separates cooperative cancellation from stale completion and stale finally handling', async ({
  page,
}) => {
  const start = page.getByTestId('async-action-start');
  const replace = page.getByTestId('async-action-replace');
  const status = page.getByTestId('async-action-status');
  const starts = page.getByTestId('async-action-starts');
  const aborts = page.getByTestId('async-action-aborts');

  await start.click();
  await page.getByTestId('async-action-cancel').click();
  await expect(status).toHaveText('Cancelled request 1');
  await expect(aborts).toHaveText('Abort requests: 1');
  await expect(start).not.toHaveAttribute('aria-disabled');

  await start.click();
  await replace.click();
  await expect(starts).toHaveText('Accepted actions: 3');
  await expect(aborts).toHaveText('Abort requests: 2');
  await expect(status).toHaveText('Saving request 3');

  await page.getByTestId('async-action-complete-oldest').click();
  await expect(status).toHaveText('Saving request 3');
  await expect(start).toHaveAttribute('aria-disabled', 'true');

  await page.getByTestId('async-action-complete-oldest').click();
  await expect(status).toHaveText('Completed request 3');
  await expect(start).not.toHaveAttribute('aria-disabled');
});

test('aborts owned async work and releases the probe on destruction', async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', error => pageErrors.push(error));
  await page.getByTestId('async-action-start').click();
  await expect(page.getByTestId('async-action-status')).toHaveText('Saving request 1');
  await page.getByTestId('async-action-replace').click();
  await expect(page.getByTestId('async-action-aborts')).toHaveText('Abort requests: 1');
  await expect(page.getByTestId('async-action-status')).toHaveText('Saving request 2');

  await page.getByTestId('remove-async-action-probe').click();
  await expect(page.getByTestId('async-action-start')).toHaveCount(0);
  await expect(page.getByTestId('async-action-cleanup-aborts')).toHaveText('Cleanup aborts: 1');

  await page.getByTestId('restore-async-action-probe').click();
  await expect(page.getByTestId('async-action-status')).toHaveText('Action idle');
  await expect(page.getByTestId('async-action-starts')).toHaveText('Accepted actions: 0');
  expect(pageErrors).toEqual([]);
});

test('guards async work at the form submit boundary while preserving submitted data', async ({
  page,
}) => {
  const input = page.getByLabel('Async form value');
  const submit = page.getByTestId('async-form-submit');
  const starts = page.getByTestId('async-form-starts');

  await input.fill('consumer-value');
  await page
    .getByTestId('async-form-submit-twice')
    .evaluate((element: HTMLButtonElement) => element.click());
  await expect(submit).toHaveAttribute('aria-disabled', 'true');
  await expect(starts).toHaveText('Accepted form submits: 1');
  await expect(page.getByTestId('async-form-data')).toHaveText('Submitted value: consumer-value');
  await expect(page.getByTestId('async-form-intent')).toHaveText('Submitted intent: save');
  await expect(page.getByTestId('async-form-submitter')).toHaveText('Submitter: async-form-submit');

  await input.press('Enter');
  await submit.dispatchEvent('click');
  await expect(starts).toHaveText('Accepted form submits: 1');

  await page.getByTestId('async-form-complete').click();
  await expect(submit).not.toHaveAttribute('aria-disabled');
  await submit.click();
  await expect(starts).toHaveText('Accepted form submits: 2');
});

test('applies compiled daisyUI variables to nested and per-element theme scopes', async ({
  page,
}) => {
  const outer = page.getByTestId('theme-contract');
  const nested = page.getByTestId('nested-theme');
  const component = page.getByTestId('component-theme');

  await expect(outer).toHaveAttribute('data-theme', 'corporate');
  await expect(nested).toHaveAttribute('data-theme', 'cupcake');
  await expect(component).toHaveAttribute('data-theme', 'zordon-visual');

  const radii = await Promise.all(
    [outer, nested, component].map(locator =>
      locator.evaluate(element =>
        getComputedStyle(element).getPropertyValue('--radius-box').trim(),
      ),
    ),
  );
  const [outerRadius, nestedRadius, customRadius] = radii;
  expect(nestedRadius).not.toBe(outerRadius);
  expect(customRadius).toBe('1.25rem');

  await page
    .getByTestId('clear-nested-theme')
    .evaluate((element: HTMLButtonElement) => element.click());
  await expect(nested).not.toHaveAttribute('data-theme');
  await expect
    .poll(() =>
      nested.evaluate(element => getComputedStyle(element).getPropertyValue('--radius-box').trim()),
    )
    .toBe(outerRadius);
});

test('uses preferred dark only when an explicit theme boundary is absent', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  const systemScope = page.getByTestId('system-theme');

  const readBaseColor = () =>
    systemScope.evaluate(element =>
      getComputedStyle(element).getPropertyValue('--color-base-100').trim(),
    );
  const preferredDarkColor = await readBaseColor();

  await page
    .getByTestId('set-system-light')
    .evaluate((element: HTMLButtonElement) => element.click());
  await expect(systemScope).toHaveAttribute('data-theme', 'light');
  const explicitLightColor = await readBaseColor();
  expect(explicitLightColor).not.toBe(preferredDarkColor);

  await page
    .getByTestId('clear-system-theme')
    .evaluate((element: HTMLButtonElement) => element.click());
  await expect(systemScope).not.toHaveAttribute('data-theme');
  await expect.poll(readBaseColor).toBe(preferredDarkColor);
});
