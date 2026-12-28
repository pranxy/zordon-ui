# Zordon UI documentation site — design system

> **Status:** Implemented. Redesigned on 2026-12-28; the first version (2026-09-23) is described in
> [`.plans/docs-site-design-system.md`](../../.plans/docs-site-design-system.md).
> **Scope:** The documentation website (`projects/docs`) only. This is not the library's public styling API.

The design files are a guideline for layout, visuals and behaviour. Names, APIs and facts come from
the library, so where the two disagree the library wins.

The system has three layers, so each pattern is defined once:

1. **Tokens** — CSS custom properties (colour aliases, type, space, radius, layout, code, maturity).
2. **Primitives** — a small set of global classes for patterns that have no behaviour.
3. **Components** — Angular `docs-*` components for every repeated structure, fed by typed data.

## Ground rules

| Rule                                                                                                                                                         | Why                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **Colour comes from daisyUI.** The site redefines no `--color-*` value; it only aliases them.                                                                | [ADR 0003](../../docs/architecture/0003-styling-and-theming.md): daisyUI is the visual source of truth.                    |
| **Site tokens use `--docs-*`, never `--zd-*`.**                                                                                                              | The [safe customization contract](../../docs/foundations/safe-customization.md) reserves `--zd-*` for Zordon's public API. |
| **Previews use real library components.** The shell uses them too, where the visuals match.                                                                  | The site is the first consumer, and any gap it finds is a library finding.                                                 |
| **No inline styles.** Responsive behaviour lives in component styles or primitives.                                                                          | One place to change each pattern.                                                                                          |
| **SSR first.** Everything renders meaningful HTML on the server; copy buttons, filters and playgrounds enhance it after hydration without moving the layout. | Pages work without JavaScript.                                                                                             |
| **Content comes from data.** API names, maturity and import paths come from the site catalogue and the library.                                              | Copy can't contradict the shipped API.                                                                                     |

## 1. Tokens

`src/styles/tokens.css` holds every token, with its values.

- **Colour aliases** are declared on every `[data-theme]` scope, so a nested theme preview resolves
  them against its own palette. `--docs-accent-strong` is the accent as text, and
  `--docs-accent-fill` with `--docs-accent-text` is the accent behind text. In the dark theme both
  differ from the primary, which has too little contrast for either use.
- **Maturity** colours are derived from the theme. "Experimental" is reserved for optional integrations.
- **Code** panels keep the same dark palette in every theme.
- **Type:** Outfit for `h1`/`h2` and the brand, Inter for text, JetBrains Mono for code. The faces are
  self-hosted Latin subsets declared in `src/styles/fonts.css`; the performance check limits their
  number and weight (see [bundle-size budgets](../../docs/testing/bundle-size-budgets.md#fonts)).
- **Layout:** 90rem container, 16.5rem sidebar, 12.5rem table of contents.
- **Breakpoints:** below 68.75rem (1100px) the table of contents is hidden; below 47.5rem (760px) the
  sidebar moves into a drawer opened from the header.
- **Themes:** `styles.css` compiles only `light` and `dark`, which the site switches between. The ten
  other themes in the Home and Themes previews load with those pages (`showcase-themes-*.css`); a script in `index.html` applies the saved choice, or the system
  preference, before first paint.
- **Motion:** transitions and smooth scrolling are off under `prefers-reduced-motion`.

## 2. Primitives

`src/styles/primitives.css` holds the base element rules (in `@layer base`, so daisyUI still wins) and
these classes: `docs-eyebrow`, `docs-lead`, `docs-muted`, `docs-code-inline`, `docs-prose`,
`docs-stack`, `docs-cluster`, `docs-choice`, `docs-field`, `docs-status`, `docs-nav-link`,
`docs-popover`, `docs-icon-button`, `docs-card-link`, `docs-icon` and `docs-visually-hidden`.

## 3. Components

All are standalone, `OnPush` and signal-based, in `src/app/ui/`. Pages import them from `app/ui/index.ts`.
The gallery at `/__zordon-tests__/ui` shows them together.

| Folder      | Components                                                                                                                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shell`     | Brand, primary and side navigation, navigation drawer (`ZdDrawer`), breadcrumbs (`ZdBreadcrumbs`), layout, table of contents, pager, footer, theme toggle, search button and dialog (`ZdModal`) |
| `page`      | Page header, section, callout, steps, FAQ (`ZdCollapse`), feature grid, link card, meta grid                                                                                                    |
| `code`      | Code block, code tabs, copy button, example (preview and source), and `highlight()`, a pure tokenizer that gives the same output on server and client                                           |
| `reference` | Component header, playground, chip group, API table, and `docs-reference-page`, which owns the skeleton of a reference page                                                                     |
| `catalogue` | Component index with its filters, component card, category glyph, maturity badge and legend                                                                                                     |
| `services`  | Saved preferences, scroll spy, page scrolling                                                                                                                                                   |

- **Data.** `site-catalog.ts` lists the pages with their table of contents, and `navigation.ts` derives
  every menu, breadcrumb and pager from it. The outline is static data because a runtime registry
  would update the shell after rendering and break hydration; e2e tests check that its links resolve.
- **Search.** `content/search.ts` ranks pages, components and API members. The API part,
  `search-api-index.ts`, is generated from the API reports: run `npm run docs:search-index` after
  changing the public API. CI checks that it is current.
- **Guardrail.** `npm run check:docs:design-system` rejects inline styles, colour literals outside the
  tokens, and definitions of `--zd-*` or `--color-*`.

**Adding a component reference page**

1. Add the page to `site-catalog.ts` with `defineComponentPage` (id, label, description, maturity
   and its example sub-sections; the shared outline is added for you), list it in
   `componentReferencePages` in catalogue order, and add a loader to `app.routes.ts`. Previous and
   next links are derived from that order, and the catalogue card and side navigation link to the
   page automatically.
2. Put the page's copy, API rows and snippets in `content/<component>.content.ts`, mirroring the
   library source. Describe everything except the playground and examples as one `DocsReference`
   object. Native form controls share their vocabulary (colors, sizes, playground controls, API
   rows, notices) through `content/form-controls.content.ts`.
3. Render it with `docs-reference-page`, which owns the header, maturity notice, install, API,
   accessibility, customization and SSR sections in the order the outline expects. Project the
   playground with `docsReferencePlayground`; everything else projected becomes the examples,
   usually level-3 `docs-section` + `docs-example` blocks whose ids match the page's outline. Lay
   examples out with `.docs-stack`, `.docs-cluster`, `.docs-choice` (a label around a checkbox,
   radio or toggle), `.docs-field` (a labelled text field) and `.docs-status` (a live status line).
   Small, page-local example styling is fine in the page's `styles`; anything reused belongs in
   `app/ui` or the primitives.
4. If the component emits daisyUI classes the global stylesheet does not compile, compile them for
   that page only: a stylesheet in `pages/styles/<name>.daisy.css`
   (`@import 'tailwindcss/utilities' source(none)`, `@plugin 'daisyui' { themes: false; include: … }`
   and an `@source inline(…)` list) loaded by a template-less, unencapsulated component rendered at
   the top of the page. This keeps them out of the initial bundle. Keep each stylesheet under the
   component-style budget; split a large rule (such as the generic `menu`, shared in
   `menu-base.daisy.css`, or the generic `select`) into its own file. daisyUI's Loading glyphs
   carry SVG masks of 2.5–5.6 kB each, so Loading spreads its glyphs over three files. A component
   that ships its own stylesheet (Tooltip) needs none.
5. Add the route to the e2e route lists and the accessibility loop, then run `npm run test:docs:ssr`,
   which includes the design-system check.
