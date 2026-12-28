import type { DocsTableColumn, DocsTableRow } from '../ui/reference/api-table.component';

/** The daisyUI themes this site compiles (see `themes` in styles.css). */
export const themes = [
  'light',
  'dark',
  'cupcake',
  'retro',
  'synthwave',
  'cyberpunk',
  'valentine',
  'forest',
  'dracula',
  'nord',
  'lofi',
  'sunset',
] as const;
export type DocsPreviewTheme = (typeof themes)[number];

const darkThemes: readonly DocsPreviewTheme[] = [
  'dark',
  'synthwave',
  'forest',
  'dracula',
  'sunset',
];

export function colorScheme(theme: DocsPreviewTheme): 'dark' | 'light' {
  return darkThemes.includes(theme) ? 'dark' : 'light';
}

export const enableCode = `@plugin "daisyui" {
  themes: light --default, dark --prefersdark, cupcake;
}`;

export const flagColumns: readonly DocsTableColumn[] = [
  { key: 'flag', label: 'Flag', kind: 'name' },
  { key: 'effect', label: 'What it does' },
];

export const flagRows: readonly DocsTableRow[] = [
  { flag: '--default', effect: 'Theme used when no `data-theme` is set.' },
  {
    flag: '--prefersdark',
    effect: 'Theme used when the operating system prefers a dark color scheme.',
  },
];

export const applyCode = `<html data-theme="cupcake">
  <!-- this card is always dark -->
  <article zdCard data-theme="dark">…</article>
</html>`;

export const runtimeCode = `<div
  [zdThemeController]="{
    themes: ['light', 'dark', 'cupcake'],
    storageKey: 'theme',
    target: 'document',
  }"
  (themeChange)="saveTheme($event)"
>
  <select zdThemeSelect aria-label="Theme">
    <option value="light">Light</option>
    <option value="dark">Dark</option>
    <option value="cupcake">Cupcake</option>
  </select>
</div>`;

export const darkCode = `<label [zdThemeController]="{ storageKey: 'theme', target: 'document' }">
  <input type="checkbox" zdThemeToggle="dark" offTheme="light" />
  Dark mode
</label>`;

export const customCode = `@plugin "daisyui/theme" {
  name: "brand";
  default: false;
  prefersdark: false;
  color-scheme: light;
  --color-primary: oklch(52% 0.22 277);
  --color-primary-content: oklch(98% 0.01 277);
  --radius-box: 1rem;
  --radius-field: 0.5rem;
}`;
