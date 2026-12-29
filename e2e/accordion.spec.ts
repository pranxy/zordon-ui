import type { Locator, Page } from '@playwright/test';

import { expect, test } from './fixtures/accessibility';

/**
 * Clicks a section's button and returns the group's height with its height animations paused at each
 * fraction of their duration, so the result does not depend on frame timing.
 */
function heightsDuringClick(
  group: Locator,
  name: string,
  fractions: readonly number[],
): Promise<{ animations: number; heights: number[] }> {
  return group.evaluate(
    async (element, { name, fractions }) => {
      const button = [...element.querySelectorAll('button')].find(
        candidate => candidate.textContent?.trim() === name,
      )!;
      button.click();
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      const animations = element
        .getAnimations({ subtree: true })
        .filter(
          animation => (animation as CSSTransition).transitionProperty === 'grid-template-rows',
        );
      for (const animation of animations) animation.pause();
      const heights = fractions.map(fraction => {
        for (const animation of animations)
          animation.currentTime = fraction * Number(animation.effect!.getTiming().duration);
        return element.getBoundingClientRect().height;
      });
      for (const animation of animations) animation.finish();
      return { animations: animations.length, heights };
    },
    { name, fractions },
  );
}

/** The panel of a section, found through its button. Closed panels are hidden from roles. */
async function panelOf(page: Page, name: string): Promise<Locator> {
  const button = page.getByRole('button', { name, exact: true });
  return page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
}

test('Accordion opens from its closed height and keeps its height while switching sections', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/__zordon-tests__/accordion');
  const group = page.getByLabel('Shipping questions', { exact: true });
  const height = async () => (await group.boundingBox())!.height;
  const closed = await height();

  const opening = await heightsDuringClick(group, 'Returns', [0, 0.5]);
  expect(opening.animations).toBe(1);
  expect(Math.abs(opening.heights[0]! - closed)).toBeLessThanOrEqual(1);
  expect(opening.heights[1]).toBeGreaterThan(closed + 1);
  await expect(group.getByText('Return any item within 30 days.')).toBeVisible();
  const open = await height();
  expect(open).toBeGreaterThan(opening.heights[1]! + 1);

  // Both answers have the same height, so nothing below the group may move.
  const switching = await heightsDuringClick(group, 'Delivery', [0, 0.25, 0.5, 0.75]);
  expect(switching.animations).toBe(2);
  for (const during of switching.heights) expect(Math.abs(during - open)).toBeLessThanOrEqual(1);
});

test('Accordion retains inert lazy content through a visible close and supports reversal', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/__zordon-tests__/accordion');
  const billing = page.getByRole('button', { name: 'Billing', exact: true });
  const panel = await panelOf(page, 'Billing');
  await billing.click();
  const note = page.getByRole('textbox', { name: 'Invoice note' });
  await note.fill('Keep during reversal');
  await panel.evaluate(async element => {
    await Promise.all(
      element
        .closest('zd-accordion-item')!
        .getAnimations()
        .map(animation => animation.finished),
    );
  });
  const openHeight = (await panel.boundingBox())!.height;
  const midway = await billing.evaluate(async button => {
    (button as HTMLButtonElement).focus();
    (button as HTMLButtonElement).click();
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    const item = button.closest('zd-accordion-item')!;
    const panel = item.querySelector<HTMLElement>('[role="region"]')!;
    const animations = item.getAnimations();
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
    }
    panel.querySelector('input')?.focus();
    return {
      height: panel.getBoundingClientRect().height,
      inert: panel.inert,
      inputPresent: !!panel.querySelector('input'),
      focusedInside: panel.contains(document.activeElement),
    };
  });
  expect(midway.inert).toBe(true);
  expect(midway.inputPresent).toBe(true);
  expect(midway.focusedInside).toBe(false);
  expect(midway.height).toBeGreaterThan(0);
  expect(midway.height).toBeLessThan(openHeight);
  // Reopen while the real CSS exit is in progress, before its completion can remove the view.
  await billing.evaluate(button => (button as HTMLButtonElement).click());
  await expect(billing).toHaveAttribute('aria-expanded', 'true');
  await expect(note).toHaveValue('Keep during reversal');
  await panel.evaluate(async element => {
    for (const animation of element.closest('zd-accordion-item')!.getAnimations())
      animation.finish();
  });
  await billing.click();
  await expect(panel).toBeHidden();
  await expect(panel.locator('input')).toHaveCount(0);
  await billing.click();
  await expect(note).toHaveValue('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await billing.click();
  await expect(panel).toBeHidden();
  await expect(panel.locator('input')).toHaveCount(0);
});

test('Accordion measures changing eager content and finishes exit when reduced motion turns on', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/__zordon-tests__/accordion');
  const panel = await panelOf(page, 'Profile');
  // The development server can load stylesheets after the content; measure once padding applies.
  await expect(panel.locator('> div')).toHaveCSS('padding-left', '16px');
  const originalHeight = (await panel.boundingBox())!.height;
  await panel.evaluate(element => {
    const content = document.createElement('p');
    content.textContent = 'Additional profile details. '.repeat(100);
    element.firstElementChild!.append(content);
  });
  const enlargedHeight = (await panel.boundingBox())!.height;
  expect(enlargedHeight).toBeGreaterThan(originalHeight);
  await page.getByRole('button', { name: 'Profile', exact: true }).evaluate(async button => {
    (button as HTMLButtonElement).click();
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    for (const animation of button.closest('zd-accordion-item')!.getAnimations()) {
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
    }
  });
  const closingHeight = (await panel.boundingBox())!.height;
  expect(closingHeight).toBeGreaterThan(0);
  expect(closingHeight).toBeLessThan(enlargedHeight);
  await expect(panel).toHaveAttribute('inert');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(panel).toBeHidden();
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.height).toBe(enlargedHeight);
});

test('Accordion coordinates single and multiple expansion, keyboard navigation and disabled items', async ({
  page,
}) => {
  // Panel animations move the buttons, so a click can start on one element and end on another.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/accordion');
  const profile = page.getByRole('button', { name: 'Profile', exact: true });
  const billing = page.getByRole('button', { name: 'Billing', exact: true });
  const more = page.getByRole('button', { name: 'More information' });
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await profile.focus();
  await page.keyboard.press('ArrowDown');
  await expect(billing).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(billing).toHaveAttribute('aria-expanded', 'true');
  await expect(profile).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowDown');
  await expect(more).toBeFocused();
  await page.keyboard.press('Home');
  await expect(profile).toBeFocused();
  await page.keyboard.press('End');
  await expect(more).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(profile).toBeFocused();
  await page.keyboard.press(' ');
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Toggle multiple' }).click();
  await billing.click();
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await expect(billing).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await expect(profile).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Expand all' }).click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('button', { name: 'Locked settings' })).toBeDisabled();
  await page.getByRole('button', { name: 'Toggle group disabled' }).click();
  await expect(profile).toBeDisabled();
});

test('Accordion preserves or recreates lazy views and isolates panel controls and nested groups', async ({
  page,
}) => {
  // Panel animations move the buttons, so a click can start on one element and end on another.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/accordion');
  const profile = page.getByRole('button', { name: 'Profile', exact: true });
  const billing = page.getByRole('button', { name: 'Billing', exact: true });
  const name = page.getByRole('textbox', { name: 'Profile name' });
  await name.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await expect(name).toBeFocused();
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  // The nested group is written inline, and keeps its own state and arrow keys.
  const nested = page.getByRole('button', { name: 'Nested option', exact: true });
  const second = page.getByRole('button', { name: 'Second nested option' });
  await nested.click();
  await expect(nested).toHaveAttribute('aria-expanded', 'true');
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(second).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(second).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Lazy nested content')).toBeVisible();
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await billing.click();
  const note = page.getByRole('textbox', { name: 'Invoice note' });
  await note.fill('Discard me');
  await billing.click();
  await expect(page.locator('input[aria-label="Invoice note"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Toggle preservation' }).click();
  await billing.click();
  await note.fill('Keep me');
  await billing.click();
  await expect(page.locator('input[aria-label="Invoice note"]')).toHaveCount(1);
  await expect(note).toBeHidden();
  await billing.click();
  await expect(note).toHaveValue('Keep me');
});

test('Accordion supports consumer deep links and native details and radio alternatives', async ({
  page,
}) => {
  // The native details animate too, and would move the radio during its click.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/accordion#billing');
  await expect(page.getByRole('button', { name: 'Billing', exact: true })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Profile', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await page.locator('summary').filter({ hasText: 'Native second' }).click();
  await expect(page.getByTestId('accordion-fixture').locator('details').nth(1)).toHaveAttribute(
    'open',
    '',
  );
  await expect(
    page.getByTestId('accordion-fixture').locator('details').first(),
  ).not.toHaveAttribute('open');
  await page.getByRole('radio', { name: 'Radio second' }).check();
  await expect(page.getByRole('radio', { name: 'Radio first' })).not.toBeChecked();
});

test('Accordion keeps labelled relationships, focus, RTL layout and reduced motion with axe', async ({
  page,
  runAxeScan,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 1600 });
  await page.goto('/__zordon-tests__/accordion');
  await page.getByRole('button', { name: 'Toggle direction' }).click();
  const profile = page.getByRole('button', { name: 'Profile', exact: true });
  await profile.focus();
  await expect(profile).toBeFocused();
  expect(await profile.evaluate(el => getComputedStyle(el).textAlign)).toBe('start');
  const panel = await panelOf(page, 'Profile');
  await expect(panel).toHaveAttribute('aria-labelledby', (await profile.getAttribute('id'))!);
  expect(
    await page
      .locator('zd-accordion-item')
      .first()
      .evaluate(el => getComputedStyle(el).transitionDuration),
  ).toBe('0s');
  expect(
    await page.getByTestId('accordion-fixture').evaluate(el => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  expect((await runAxeScan()).violations).toEqual([]);
  await page.emulateMedia({ forcedColors: 'active' });
  await profile.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(profile).toBeFocused();
  await expect(profile).toBeVisible();
  // The outline surrounds the whole clickable row, which the button's pseudo-element covers.
  expect(await profile.evaluate(el => getComputedStyle(el, '::after').outlineStyle)).toBe('solid');
});

test('Accordion draws joined and separated items, and utilities override its defaults', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/accordion');
  const appearance = (group: string, name: string) =>
    page
      .getByLabel(group, { exact: true })
      .getByRole('button', { name, exact: true })
      .evaluate(button => {
        const item = button.closest('zd-accordion-item')!;
        const style = getComputedStyle(item);
        const body = item.querySelector('[role="region"] > div')!;
        return {
          border: style.borderInlineStartWidth,
          top: style.borderBlockStartWidth,
          corners: [style.borderStartStartRadius, style.borderEndEndRadius].map(
            radius => parseFloat(radius) > 0,
          ),
          weight: getComputedStyle(button.parentElement!).fontWeight,
          space: getComputedStyle(body).paddingBottom,
        };
      });
  const defaults = { border: '1px', weight: '600', space: '16px' };
  expect(await appearance('Saved cards', 'Card ending 1111')).toEqual({
    ...defaults,
    top: '1px',
    corners: [true, false],
  });
  // Joined items share one border and only the group's outer corners are round.
  expect(await appearance('Saved cards', 'Card ending 4242')).toEqual({
    ...defaults,
    top: '0px',
    corners: [false, false],
  });
  expect(await appearance('Saved cards', 'Card ending 9999')).toEqual({
    border: '2px',
    top: '2px',
    corners: [false, true],
    weight: '400',
    space: '24px',
  });
  expect(await appearance('Shipping questions', 'Delivery')).toEqual({
    ...defaults,
    top: '1px',
    corners: [true, true],
  });
});

test('Accordion header actions work beside a fully clickable heading row', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__zordon-tests__/accordion');
  const heading = page.getByRole('heading', { name: 'Card ending 4242', exact: true });
  const section = heading.getByRole('button');
  const edit = page.getByRole('button', { name: 'Edit', exact: true });
  await edit.click();
  await expect(page.getByText('Edited 1 times.')).toBeVisible();
  await expect(section).toHaveAttribute('aria-expanded', 'true');
  await section.focus();
  await page.keyboard.press('Tab');
  await expect(edit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Edited 2 times.')).toBeVisible();
  await expect(section).toHaveAttribute('aria-expanded', 'true');
  // The indicator, at the far end of the row, belongs to the button too.
  const row = (await heading.boundingBox())!;
  await page.mouse.click(row.x + row.width - 24, row.y + row.height / 2);
  await expect(section).toHaveAttribute('aria-expanded', 'false');
});

test('Accordion stays open when a click reopens it as the closing animation ends', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/__zordon-tests__/accordion');
  const panel = await panelOf(page, 'Profile');
  await expect(panel.locator('> div')).toHaveCSS('padding-left', '16px');
  const button = page.getByRole('button', { name: 'Profile', exact: true });
  const finished = await button.evaluate(async element => {
    const item = element.closest('zd-accordion-item')!;
    const exits = () =>
      item
        .getAnimations()
        .filter(a => (a as CSSTransition).transitionProperty === 'grid-template-rows');
    (element as HTMLButtonElement).click();
    for (let frame = 0; frame < 60 && !exits().length; frame++)
      await new Promise(resolve => requestAnimationFrame(resolve));
    // Let the item start waiting for the animation, then end it in the same task as the click.
    await new Promise(resolve => requestAnimationFrame(resolve));
    const running = exits();
    (element as HTMLButtonElement).click();
    for (const animation of running) animation.finish();
    return running.length;
  });
  expect(finished).toBeGreaterThan(0);
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  // Wait out the opening animation, so that a late change would show.
  await page.waitForTimeout(400);
  await expect(panel).toBeVisible();
});

test('Accordion header actions neither squeeze the heading nor widen a narrow item', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/__zordon-tests__/accordion');
  const heading = page.getByRole('heading', { name: 'Card ending 4242', exact: true });
  const edit = page
    .getByRole('heading', { name: 'Card ending 4242', exact: true })
    .locator('xpath=following-sibling::*[1]')
    .getByRole('button')
    .first();
  await edit.evaluate(element => {
    for (const label of ['Duplicate', 'Remove']) {
      const action = element.cloneNode() as HTMLButtonElement;
      action.textContent = label;
      action.style.paddingInline = '1rem';
      element.after(action);
    }
  });
  const trigger = (await heading.getByRole('button').boundingBox())!;
  const actions = (await edit.locator('..').boundingBox())!;
  expect(trigger.width).toBeGreaterThanOrEqual(120);
  expect(trigger.x + trigger.width).toBeLessThanOrEqual(actions.x + 1);
  // The item clips its content, so nothing may reach past its edge.
  const overflow = () =>
    edit.evaluate(element => {
      const item = element.closest('zd-accordion-item')!;
      const edge = item.getBoundingClientRect().right;
      return Math.max(
        ...[item.querySelector('[role="region"]')!, element].map(
          part => part.getBoundingClientRect().right - edge,
        ),
      );
    });
  expect(await overflow()).toBeLessThanOrEqual(0);
  await edit.evaluate(element => {
    while (element.nextElementSibling) element.nextElementSibling.remove();
    element.textContent = 'Download invoice';
    element.style.cssText = 'white-space: nowrap; padding-inline: 1rem';
  });
  expect(await overflow()).toBeLessThanOrEqual(0);
});

test('Accordion open content stays hidden inside a hidden ancestor', async ({ page }) => {
  await page.goto('/__zordon-tests__/accordion');
  const input = page.getByRole('textbox', { name: 'Profile name' });
  await expect(input).toBeVisible();
  await page.getByTestId('accordion-fixture').evaluate(element => {
    element.style.visibility = 'hidden';
  });
  await expect(input).toBeHidden();
});
