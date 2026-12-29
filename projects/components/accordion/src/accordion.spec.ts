import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideZordonUi } from '@pranxy/zordon-ui';
import {
  ZdAccordion,
  ZdAccordionContent,
  ZdAccordionItem,
  type ZdAccordionHeadingLevel,
  type ZdAccordionIndicator,
  type ZdAccordionVariant,
} from './accordion';

@Component({
  imports: [ZdAccordion, ZdAccordionContent, ZdAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<zd-accordion
    aria-label="Settings"
    [multiExpandable]="multi()"
    [disabled]="disabled()"
    [softDisabled]="false"
    [indicator]="indicator()"
    [variant]="variant()"
    [headingLevel]="level()"
  >
    <zd-accordion-item
      #first="zdAccordionItem"
      id="first"
      class="consumer"
      heading="First"
      [classes]="{ heading: 'heading-class', content: 'content-class' }"
      [preserveContent]="preserve()"
      [(expanded)]="open"
    >
      <ng-template zdAccordionContent><input aria-label="Draft" /></ng-template>
    </zd-accordion-item>
    <zd-accordion-item #second="zdAccordionItem" id="second">
      <span zdAccordionHeading>Second <em>section</em></span>
      <button zdAccordionActions type="button" (click)="actions.set(actions() + 1)">Edit</button>
      <p>Eager body</p>
      <zd-accordion aria-label="Nested">
        <zd-accordion-item id="inner" heading="Inner">
          <ng-template zdAccordionContent><i>Lazy inner</i></ng-template>
        </zd-accordion-item>
        <zd-accordion-item id="inner-last" heading="Inner last">Last</zd-accordion-item>
      </zd-accordion>
    </zd-accordion-item>
  </zd-accordion>`,
})
class Host {
  readonly open = signal(false);
  readonly multi = signal(false);
  readonly disabled = signal(false);
  readonly preserve = signal(false);
  readonly actions = signal(0);
  readonly indicator = signal<ZdAccordionIndicator>('arrow');
  readonly variant = signal<ZdAccordionVariant>('joined');
  readonly level = signal<ZdAccordionHeadingLevel>(3);
  readonly group = viewChild.required(ZdAccordion);
  readonly first = viewChild.required<ZdAccordionItem>('first');
  readonly second = viewChild.required<ZdAccordionItem>('second');
}

describe('Accordion', () => {
  let attached: HTMLElement | undefined;
  afterEach(() => {
    attached?.remove();
    TestBed.resetTestingModule();
  });

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    const element = fixture.nativeElement as HTMLElement;
    attached = element;
    document.body.append(element); // Focus needs a connected element.
    await fixture.whenStable();
    return {
      fixture,
      host: fixture.componentInstance,
      element,
      item: (id: string) => element.querySelector<HTMLElement>(`#${id}`)!,
      button: (id: string) =>
        element.querySelector<HTMLButtonElement>(`#${id} > :is(h2, h3, h4, h5, h6) > button`)!,
      panel: (id: string) => element.querySelector<HTMLElement>(`#${id} > [role='region']`)!,
    };
  }
  const press = (target: HTMLElement, key: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  it('pairs each button with a hidden, inert and labelled panel', async () => {
    const { fixture, host, element, button, panel } = await setup();
    expect(element.querySelector('zd-accordion')!.getAttribute('role')).toBe('group');
    expect(button('first').type).toBe('button');
    expect(button('first').getAttribute('aria-expanded')).toBe('false');
    expect(button('first').getAttribute('aria-controls')).toBe(panel('first').id);
    expect(panel('first').getAttribute('aria-labelledby')).toBe(button('first').id);
    expect(panel('first').id).not.toBe(panel('second').id);
    expect(panel('first').hidden).toBe(true);
    expect(panel('first').hasAttribute('inert')).toBe(true);
    host.first().expand();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    expect(button('first').getAttribute('aria-expanded')).toBe('true');
    expect(panel('first').hidden).toBe(false);
    expect(panel('first').hasAttribute('inert')).toBe(false);
    host.first().toggle();
    await fixture.whenStable();
    expect(host.open()).toBe(false);
  });

  it('takes its heading from text or projected content and keeps actions outside the button', async () => {
    const { fixture, host, item, button } = await setup();
    expect(button('first').textContent!.trim()).toBe('First');
    expect(button('second').textContent!.trim()).toBe('Second section');
    const action = [...item('second').querySelectorAll('button')].find(
      candidate => candidate.textContent === 'Edit',
    )!;
    expect(action.closest('h3')).toBeNull();
    action.click();
    await fixture.whenStable();
    expect(host.actions()).toBe(1);
    expect(host.second().expanded()).toBe(false);
  });

  it('renders the chosen native heading level and keeps working after it changes', async () => {
    const { fixture, host, item, button } = await setup();
    for (const level of [2, 3, 4, 5, 6] as const) {
      host.level.set(level);
      await fixture.whenStable();
      expect(button('first').parentElement!.tagName).toBe(`H${level}`);
    }
    button('first').click();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    host.level.set('4' as unknown as ZdAccordionHeadingLevel);
    await fixture.whenStable();
    expect(item('first').querySelector('h3 > button')).not.toBeNull();
  });

  it('coordinates single and multiple expansion, group commands and external state', async () => {
    const { fixture, host, button } = await setup();
    host.first().expand();
    await fixture.whenStable();
    host.second().expand();
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(host.second().expanded()).toBe(true);
    host.group().collapseAll();
    await fixture.whenStable();
    expect(host.second().expanded()).toBe(false);
    host.multi.set(true);
    await fixture.whenStable();
    host.group().expandAll();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    expect(host.second().expanded()).toBe(true);
    host.second().collapse();
    host.open.set(false);
    await fixture.whenStable();
    expect(host.first().expanded()).toBe(false);
    expect(host.second().expanded()).toBe(false);
    host.disabled.set(true);
    await fixture.whenStable();
    expect(button('first').disabled).toBe(true);
  });

  it('keeps a nested group separate from its outer group', async () => {
    const { fixture, host, element, button } = await setup();
    host.second().expand();
    await fixture.whenStable();
    expect(element.querySelector('i')).toBeNull();
    button('inner').click();
    await fixture.whenStable();
    expect(element.querySelector('i')).not.toBeNull();
    expect(host.second().expanded()).toBe(true);
    button('inner').focus();
    press(button('inner'), 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(button('inner-last'));
    press(button('inner-last'), 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(button('inner-last'));
    host.first().focus();
    expect(document.activeElement).toBe(button('first'));
    press(button('first'), 'End');
    await fixture.whenStable();
    expect(document.activeElement).toBe(button('second'));
  });

  it('retains an inert lazy view until the exit ends and ignores an exit that was reversed', async () => {
    const { fixture, host, item, panel } = await setup();
    host.first().expand();
    await fixture.whenStable();
    const draft = panel('first').querySelector('input')!;
    // jsdom has no layout or CSS transitions. Control only the browser's completion boundary; the
    // browser suite checks the geometry with the real stylesheet.
    let complete!: () => void;
    let completion!: Promise<void>;
    item('first').getAnimations = () => [
      {
        transitionProperty: 'grid-template-rows',
        finished: (completion = new Promise<void>(resolve => {
          complete = resolve;
        })),
      } as unknown as Animation,
    ];
    host.first().collapse();
    await fixture.whenStable();
    expect(panel('first').hasAttribute('inert')).toBe(true);
    expect(panel('first').hidden).toBe(false);
    expect(panel('first').querySelector('input')).toBe(draft);
    complete();
    await Promise.allSettled([completion]);
    await fixture.whenStable();
    expect(panel('first').hidden).toBe(true);
    expect(panel('first').querySelector('input')).toBeNull();

    host.first().expand();
    await fixture.whenStable();
    const reopened = panel('first').querySelector('input')!;
    host.first().collapse();
    await fixture.whenStable();
    host.first().expand();
    await fixture.whenStable();
    complete();
    await Promise.allSettled([completion]);
    await fixture.whenStable();
    expect(panel('first').hidden).toBe(false);
    expect(panel('first').hasAttribute('inert')).toBe(false);
    expect(panel('first').querySelector('input')).toBe(reopened);

    // The exit can also end after a reopening click but before the next render.
    host.first().collapse();
    await fixture.whenStable();
    host.first().expand();
    complete();
    await Promise.allSettled([completion]);
    await fixture.whenStable();
    expect(panel('first').hidden).toBe(false);
    expect(panel('first').querySelector('input')).toBe(reopened);

    host.first().collapse();
    await fixture.whenStable();
    fixture.destroy();
    complete();
    await Promise.allSettled([completion]);
  });

  it('preserves lazy views only after first opening and destroys them when preservation is removed', async () => {
    const { fixture, host, panel } = await setup();
    const input = () => panel('first').querySelector('input');
    host.preserve.set(true);
    await fixture.whenStable();
    expect(input()).toBeNull();
    host.first().expand();
    await fixture.whenStable();
    const created = input()!;
    host.first().collapse();
    await fixture.whenStable();
    expect(input()).toBe(created);
    host.first().expand();
    await fixture.whenStable();
    expect(input()).toBe(created);
    host.first().collapse();
    host.preserve.set(false);
    await fixture.whenStable();
    expect(input()).toBeNull();
  });

  it('adds prefixed daisyUI classes beside consumer classes', async () => {
    TestBed.configureTestingModule({
      providers: [provideZordonUi({ classPrefixes: { daisyUi: 'du-' } })],
    });
    const { fixture, host, item, button, panel } = await setup();
    const classes = item('first').classList;
    expect([...classes]).toEqual(expect.arrayContaining(['consumer', 'du-collapse-close']));
    expect(classes.contains('du-collapse-arrow')).toBe(true);
    host.indicator.set('plus');
    host.variant.set('separated');
    host.open.set(true);
    await fixture.whenStable();
    expect(classes.contains('du-collapse-open')).toBe(true);
    expect(classes.contains('du-collapse-arrow')).toBe(false);
    expect(classes.contains('du-collapse-plus')).toBe(true);
    expect(item('first').dataset['variant']).toBe('separated');
    host.indicator.set('none');
    await fixture.whenStable();
    expect(classes.contains('du-collapse-plus')).toBe(false);
    const heading = button('first').parentElement!;
    expect(heading.classList.contains('du-collapse-title')).toBe(true);
    expect(heading.classList.contains('heading-class')).toBe(true);
    const content = panel('first').querySelector('.du-collapse-content')!;
    expect(content.classList.contains('content-class')).toBe(true);
  });

  it('lets events from its content reach ancestors without operating the group', async () => {
    const { fixture, host, element, panel } = await setup();
    host.first().expand();
    await fixture.whenStable();
    const keydown = vi.fn();
    element.addEventListener('keydown', keydown);
    press(panel('first').querySelector('input')!, 'Enter');
    await fixture.whenStable();
    expect(keydown).toHaveBeenCalledOnce();
    expect(host.open()).toBe(true);
  });

  it('keeps its button and lazy content when a test overrides the component metadata', async () => {
    TestBed.overrideComponent(ZdAccordionItem, { add: { styles: [':host { margin: 0; }'] } });
    const { fixture, host, panel } = await setup();
    host.first().expand();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    expect(panel('first').querySelector('input')).not.toBeNull();
  });

  it('satisfies the Aria development checks', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { fixture, host } = await setup();
    host.first().expand();
    await fixture.whenStable();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('supports assistive-technology activation without toggling twice for ordinary clicks', async () => {
    const { fixture, host, button } = await setup();
    button('first').click();
    await fixture.whenStable();
    expect(host.open()).toBe(true);
    button('first').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    // Aria ignores trusted clicks without pointer data; tests cannot dispatch trusted events.
    const assistive = { isTrusted: true, detail: 0, screenX: 0, screenY: 0 } as MouseEvent;
    host.first()['activate']({ ...assistive, defaultPrevented: true });
    expect(host.open()).toBe(false);
    host.first()['activate'](assistive);
    expect(host.open()).toBe(true);
    host.first()['activate'](assistive);
    expect(host.open()).toBe(false);
    host.disabled.set(true);
    await fixture.whenStable();
    host.first()['activate'](assistive);
    expect(host.open()).toBe(false);
  });
});
