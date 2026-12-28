import type { DocsCodeFile } from '../ui/code/code-tabs.component';
import type { DocsFaqItem } from '../ui/page/faq.component';
import type { DocsLinkCard } from '../ui/page/link-card.component';

const runtime = '@pranxy/zordon-ui';
const build = 'tailwindcss @tailwindcss/postcss postcss daisyui';
/** Peer dependencies that Yarn doesn't install by itself. Exact, like the package's own range. */
const angularPeers = '@angular/aria@22.3.5 @angular/cdk@22.3.5';

export const installCommands: readonly DocsCodeFile[] = [
  {
    label: 'npm',
    language: 'bash',
    code: `npm install ${runtime}\nnpm install -D ${build}`,
  },
  {
    label: 'pnpm',
    language: 'bash',
    code: `pnpm add ${runtime}\npnpm add -D ${build}`,
  },
  {
    label: 'yarn',
    language: 'bash',
    code: `yarn add ${runtime} ${angularPeers}\nyarn add -D ${build}`,
  },
  {
    label: 'bun',
    language: 'bash',
    code: `bun add ${runtime}\nbun add -d ${build}`,
  },
];

export const postcssConfig = `{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}`;

export const stylesheet = `@import "tailwindcss";
@plugin "daisyui";

/* Classes the components add at runtime; list the ones you use */
@source inline("btn btn-primary");`;

export const firstComponent = `import { Component } from '@angular/core';
import { ZdButton } from '@pranxy/zordon-ui/button';

@Component({
  selector: 'app-root',
  imports: [ZdButton],
  template: \`<button zdButton color="primary">Hello daisyUI</button>\`,
})
export class App {}`;

export const troubleshooting: readonly DocsFaqItem[] = [
  {
    question: 'Components render unstyled',
    answer:
      'Tailwind can’t see classes that Zordon UI adds at runtime. Register every class you use with @source inline(...) in the global stylesheet, and check that .postcssrc.json is in the project root. Each component page lists its classes under Setup.',
  },
  {
    question: 'The dark theme never activates',
    answer:
      'Only themes listed in the daisyUI plugin are compiled. Add dark to the themes list, then set data-theme="dark" on <html> or on any element.',
  },
  {
    question: 'My daisyUI or Tailwind classes use a prefix',
    answer:
      'Tell the components with provideZordonUi({ classPrefixes: { daisyUi, tailwind } }) in app.config.ts, using the same values as your stylesheet. Without prefixes you don’t need the provider.',
  },
  {
    question: 'Hydration warnings with SSR',
    answer:
      'Zordon UI renders the same markup on the server and in the browser. Warnings usually come from reading browser-only state, such as a saved theme, during the first render. Apply it in afterNextRender instead.',
  },
];

export const nextSteps: readonly DocsLinkCard[] = [
  {
    title: 'Themes & dark mode',
    description: 'Pick themes and switch them at runtime.',
    path: '/docs/themes',
  },
  {
    title: 'Design tokens',
    description: 'Colors, radii and sizes every component uses.',
    path: '/docs/tokens',
  },
  {
    title: 'Browse components',
    description: 'daisyUI’s components, as Angular components and directives.',
    path: '/components',
  },
];
