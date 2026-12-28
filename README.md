<div align="center">

# Zordon UI

**daisyUI components, the Angular way.**

Standalone Angular components and directives with typed signal inputs, styled by daisyUI and
Tailwind CSS.

[Documentation](https://pranxy.github.io/zordon-ui/) · [Components](https://pranxy.github.io/zordon-ui/components) · [Themes](https://pranxy.github.io/zordon-ui/docs/themes) · [Contributing](CONTRIBUTING.md)

[![CI](https://github.com/pranxy/zordon-ui/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/pranxy/zordon-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<a href="https://pranxy.github.io/zordon-ui/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/components-dark.png" />
    <img src="docs/assets/components-light.png" width="652" alt="A form, tabs, an alert, buttons, a badge, a progress bar and steps built with Zordon UI" />
  </picture>
</a>

<br />

</div>

> [!NOTE]
> **Zordon UI isn't on npm yet.** 66 of the 68 components planned for v1 are built and you can try
> them on the [documentation site](https://pranxy.github.io/zordon-ui/). The install commands below will work once the first
> version is published. Until 1.0, the API can still change.

## Why Zordon UI

- **Standalone, one import at a time.** Every component has its own entry point, so a view imports
  only what it uses.
- **Typed signal inputs.** daisyUI modifiers become inputs, so your editor autocompletes colors, sizes
  and variants.
- **Every daisyUI theme.** Use the built-in themes or your own, and switch them with one `data-theme`
  attribute.
- **Accessibility built in.** Keyboard support, focus management and ARIA come with the components,
  and each page says what is left to you.
- **Works with Angular forms.** Inputs, selects and toggles stay native controls, so reactive and
  template-driven forms work as usual.
- **Ready for SSR and zoneless.** Components render on the server, hydrate, and work with or without
  Zone.js.
- **Your Tailwind build, your styles.** The visuals are daisyUI classes in your own stylesheet, so
  your prefixes, themes and overrides keep working.

## The daisyUI you know, typed

With daisyUI alone, you put class names together by hand:

```html
<button class="btn btn-primary btn-soft btn-sm" [class.btn-disabled]="saving">Save</button>
```

With Zordon UI, you set inputs that TypeScript checks. It's still a native `<button>` with the same
daisyUI classes, and `loading` also sets `aria-disabled` and stops the button from submitting its
form:

```html
<button zdButton color="primary" variant="soft" size="sm" [loading]="saving">Save</button>
```

## Quick start

You need an Angular 22 app.

Install the library, then Tailwind CSS and daisyUI as build-time dependencies:

```sh
npm install @pranxy/zordon-ui
npm install -D tailwindcss @tailwindcss/postcss postcss daisyui
```

Create `.postcssrc.json` in the project root so the Angular CLI runs Tailwind:

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

Load Tailwind and daisyUI in `src/styles.css`:

```css
@import 'tailwindcss';
@plugin "daisyui";

/* Classes the components add at runtime; list the ones you use */
@source inline("btn btn-primary");
```

> [!IMPORTANT]
> Don't skip `@source inline`. The components build their classes at runtime, where Tailwind can't
> see them, so without it they render unstyled. Every component page lists its classes.

Then import a component and use it:

```ts
import { Component } from '@angular/core';
import { ZdButton } from '@pranxy/zordon-ui/button';

@Component({
  selector: 'app-root',
  imports: [ZdButton],
  template: `<button zdButton color="primary">Hello daisyUI</button>`,
})
export class App {}
```

The [installation guide](https://pranxy.github.io/zordon-ui/docs/installation) covers pnpm, Yarn and Bun, class prefixes and
troubleshooting.

## Components

- **Actions:** [Button](https://pranxy.github.io/zordon-ui/components/button), [Dropdown](https://pranxy.github.io/zordon-ui/components/dropdown), [FAB / Speed Dial](https://pranxy.github.io/zordon-ui/components/fab), [Modal](https://pranxy.github.io/zordon-ui/components/modal), [Swap](https://pranxy.github.io/zordon-ui/components/swap), [Theme Controller](https://pranxy.github.io/zordon-ui/components/theme-controller)
- **Data display:** [Accordion](https://pranxy.github.io/zordon-ui/components/accordion), [Avatar](https://pranxy.github.io/zordon-ui/components/avatar), [Aura](https://pranxy.github.io/zordon-ui/components/aura), [Badge](https://pranxy.github.io/zordon-ui/components/badge), [Card](https://pranxy.github.io/zordon-ui/components/card), [Carousel](https://pranxy.github.io/zordon-ui/components/carousel), [Chat Bubble](https://pranxy.github.io/zordon-ui/components/chat-bubble), [Collapse](https://pranxy.github.io/zordon-ui/components/collapse), [Countdown](https://pranxy.github.io/zordon-ui/components/countdown), [Diff](https://pranxy.github.io/zordon-ui/components/diff), [Hover 3D Card](https://pranxy.github.io/zordon-ui/components/hover-3d), [Hover Gallery](https://pranxy.github.io/zordon-ui/components/hover-gallery), [Kbd](https://pranxy.github.io/zordon-ui/components/kbd), [List](https://pranxy.github.io/zordon-ui/components/list), [Stat](https://pranxy.github.io/zordon-ui/components/stat), [Status](https://pranxy.github.io/zordon-ui/components/status), [Table](https://pranxy.github.io/zordon-ui/components/table), [Text Rotate](https://pranxy.github.io/zordon-ui/components/text-rotate), [Timeline](https://pranxy.github.io/zordon-ui/components/timeline)
- **Navigation:** [Breadcrumbs](https://pranxy.github.io/zordon-ui/components/breadcrumbs), [Dock](https://pranxy.github.io/zordon-ui/components/dock), [Link](https://pranxy.github.io/zordon-ui/components/link), [Megamenu](https://pranxy.github.io/zordon-ui/components/megamenu), [Menu](https://pranxy.github.io/zordon-ui/components/menu), [Navbar](https://pranxy.github.io/zordon-ui/components/navbar), [Pagination](https://pranxy.github.io/zordon-ui/components/pagination), [Steps](https://pranxy.github.io/zordon-ui/components/steps), [Tabs](https://pranxy.github.io/zordon-ui/components/tabs)
- **Feedback:** [Alert](https://pranxy.github.io/zordon-ui/components/alert), [Loading](https://pranxy.github.io/zordon-ui/components/loading), [Progress](https://pranxy.github.io/zordon-ui/components/progress), [Radial Progress](https://pranxy.github.io/zordon-ui/components/radial-progress), [Skeleton](https://pranxy.github.io/zordon-ui/components/skeleton), [Toast](https://pranxy.github.io/zordon-ui/components/toast), [Tooltip](https://pranxy.github.io/zordon-ui/components/tooltip)
- **Data input:** [Calendar](https://pranxy.github.io/zordon-ui/components/calendar), [Checkbox](https://pranxy.github.io/zordon-ui/components/checkbox), [Fieldset](https://pranxy.github.io/zordon-ui/components/fieldset), [File Input](https://pranxy.github.io/zordon-ui/components/file-input), [Filter](https://pranxy.github.io/zordon-ui/components/filter), [Label](https://pranxy.github.io/zordon-ui/components/label), [Radio](https://pranxy.github.io/zordon-ui/components/radio), [Range](https://pranxy.github.io/zordon-ui/components/range), [Rating](https://pranxy.github.io/zordon-ui/components/rating), [Select](https://pranxy.github.io/zordon-ui/components/select), [Text Input](https://pranxy.github.io/zordon-ui/components/text-input), [Textarea](https://pranxy.github.io/zordon-ui/components/textarea), [Toggle](https://pranxy.github.io/zordon-ui/components/toggle), [Validator](https://pranxy.github.io/zordon-ui/components/validator), [OTP](https://pranxy.github.io/zordon-ui/components/otp)
- **Layout:** [Divider](https://pranxy.github.io/zordon-ui/components/divider), [Drawer](https://pranxy.github.io/zordon-ui/components/drawer), [Footer](https://pranxy.github.io/zordon-ui/components/footer), [Hero](https://pranxy.github.io/zordon-ui/components/hero), [Indicator](https://pranxy.github.io/zordon-ui/components/indicator), [Join](https://pranxy.github.io/zordon-ui/components/join), [Mask](https://pranxy.github.io/zordon-ui/components/mask), [Stack](https://pranxy.github.io/zordon-ui/components/stack)
- **Mockups:** [Browser Mockup](https://pranxy.github.io/zordon-ui/components/browser-mockup), [Code Mockup](https://pranxy.github.io/zordon-ui/components/code-mockup)

Phone Mockup and Window Mockup are still to come.

## Themes

Turn on the daisyUI themes you want in your stylesheet:

```css
@plugin "daisyui" {
  themes:
    light --default,
    dark --prefersdark,
    cupcake;
}
```

Then set `data-theme` on `<html>`, or on any element to theme only that part of the page:

```html
<html data-theme="cupcake"></html>
```

[Theme Controller](https://pranxy.github.io/zordon-ui/components/theme-controller) lets people switch themes
and can remember their choice. You can try the themes on real components in the [theme picker](https://pranxy.github.io/zordon-ui/docs/themes).

## Compatibility

| Dependency                         | Supported versions      |
| ---------------------------------- | ----------------------- |
| Angular                            | 22                      |
| `@angular/aria` and `@angular/cdk` | 22.3.5                  |
| Tailwind CSS                       | 4.1 or later, below 5   |
| daisyUI                            | 5.8.3 or later, below 6 |
| RxJS                               | 7.4 or later, below 8   |

npm installs the Angular CDK, Angular Aria and RxJS for you if they're missing. Supported browsers are
[those of Angular 22](https://angular.dev/reference/versions#browser-support).

## Help and contributing

- Found a bug or missing something? [Open an issue](https://github.com/pranxy/zordon-ui/issues).
- Want to work on the library? Start with the [contributor guide](CONTRIBUTING.md). Architecture,
  policies and testing guides are in the [project documentation](docs/README.md).

## License

[MIT](LICENSE). Zordon UI is an independent project built on [daisyUI](https://daisyui.com/).
