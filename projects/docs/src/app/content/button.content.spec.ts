import { ZdButton } from '@pranxy/zordon-ui/button';

import { playgroundCode, type PlaygroundValues } from '../ui/reference/playground.component';
import { buttonControls, buttonReference, buttonSnippet } from './button.content';

const code = (values: PlaygroundValues = {}): string => {
  const defaults = Object.fromEntries(
    buttonControls.map(control => [control.key, control.defaultValue]),
  );
  return playgroundCode(buttonSnippet, buttonControls, { ...defaults, ...values });
};

describe('Button reference', () => {
  it('documents exactly the inputs the directive has', () => {
    const { inputs } = (ZdButton as unknown as { ɵdir: { inputs: Record<string, unknown> } }).ɵdir;
    const documented = buttonReference.api.tables[0]?.rows.map(row => row['name']);
    expect([...(documented ?? [])].sort()).toEqual(Object.keys(inputs).sort());
  });
});

describe('Button playground code', () => {
  it('leaves out defaults', () => {
    expect(code()).toBe('<button zdButton color="primary">Button</button>');
    expect(code({ color: 'default' })).toBe('<button zdButton>Button</button>');
  });

  it('writes the chosen inputs in order', () => {
    expect(code({ variant: 'soft', size: 'lg', layout: 'wide', disabled: true })).toBe(
      '<button zdButton color="primary" variant="soft" size="lg" layout="wide" disabled>Button</button>',
    );
  });

  it('names icon-only buttons and drops the label', () => {
    expect(code({ layout: 'circle', label: 'Ignored' })).toBe(
      '<button zdButton color="primary" layout="circle" aria-label="Add"><svg aria-hidden="true">…</svg></button>',
    );
  });

  it('adds a spinner while loading', () => {
    expect(code({ loading: true })).toBe(`<button zdButton color="primary" loading>
  <span class="loading loading-spinner loading-xs" aria-hidden="true"></span>
  Button
</button>`);
  });

  it('escapes the label for an Angular template', () => {
    const snippet = code({ label: '<b>{{ a }}</b> @if' });
    expect(snippet).not.toContain('<b>');
    expect(snippet).not.toContain('{{');
    expect(snippet).not.toContain('@if');
  });
});
