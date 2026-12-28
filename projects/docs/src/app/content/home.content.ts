import { categorySlug, componentCategories, entriesInCategory } from './component-catalogue';

export const installCommand = 'npm install @pranxy/zordon-ui';

export const previewThemes = ['light', 'dark', 'cupcake', 'synthwave', 'retro', 'nord'] as const;

export interface HomeFeature {
  readonly title: string;
  readonly body: string;
  /** Outline path in a 24×24 box. */
  readonly icon: string;
}

export const features: readonly HomeFeature[] = [
  {
    title: 'Standalone, one import at a time',
    body: 'Everything is standalone and has its own entry point, so a view imports only what it uses.',
    icon: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  },
  {
    title: 'Typed signal inputs',
    body: 'daisyUI modifiers become typed inputs, so your editor autocompletes colors, sizes and variants.',
    icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  },
  {
    title: 'Every daisyUI theme',
    body: 'Use daisyUI’s built-in themes or your own, switched with one `data-theme` attribute.',
    icon: 'M12 3a9 9 0 0 0 0 18c1.2 0 2-.8 2-2 0-1.3-1-1.7-1-2.7 0-.8.7-1.3 1.5-1.3H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8ZM7.5 11.5h.01M10.5 7.5h.01M15 7.5h.01',
  },
  {
    title: 'Accessibility built in',
    body: 'Keyboard support, focus management and ARIA are part of each component, and every page says what is left to you.',
    icon: 'M12 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM5 8.5l7 1.5 7-1.5M12 10v4M12 14l-3 7M12 14l3 7',
  },
  {
    title: 'Works with Angular forms',
    body: 'Inputs, selects and toggles stay native controls, so reactive and template-driven forms work as usual.',
    icon: 'M4 4h16v16H4zM8 9h8M8 13h5',
  },
  {
    title: 'Styled by your Tailwind build',
    body: 'The visuals are daisyUI’s classes in your own stylesheet, so your prefixes, themes and overrides keep working.',
    icon: 'M4 6h16M4 12h10M4 18h7',
  },
];

export const plainCode = `<button class="btn btn-primary btn-soft btn-sm"
        [class.btn-disabled]="saving">
  Save
</button>`;

export const typedCode = `<button zdButton color="primary" variant="soft"
        size="sm" [loading]="saving">
  Save
</button>`;

/** Category cards: the components with a page, longest lists cut short. */
export const categories = componentCategories.map(category => {
  const names = entriesInCategory(category)
    .filter(entry => entry.path)
    .map(entry => entry.name);
  return {
    name: category,
    fragment: `cat-${categorySlug(category)}`,
    components: names.length > 7 ? `${names.slice(0, 7).join(', ')}…` : names.join(', '),
  };
});
