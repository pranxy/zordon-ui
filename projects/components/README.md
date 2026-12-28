# Zordon UI

**daisyUI components, the Angular way.** Standalone Angular components and directives with typed signal
inputs, styled by daisyUI and Tailwind CSS.

[Documentation](https://pranxy.github.io/zordon-ui/) · [Components](https://pranxy.github.io/zordon-ui/components) · [Themes](https://pranxy.github.io/zordon-ui/docs/themes) · [GitHub](https://github.com/pranxy/zordon-ui)

![A form, tabs, an alert, buttons, a badge, a progress bar and steps built with Zordon UI](https://raw.githubusercontent.com/pranxy/zordon-ui/master/docs/assets/components-light.png)

Until 1.0, the API can still change. Check the
[changelog](https://github.com/pranxy/zordon-ui/blob/master/projects/components/CHANGELOG.md) before
you upgrade.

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

> **Don't skip `@source inline`.** The components build their classes at runtime, where Tailwind can't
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

## Compatibility

| Dependency                         | Supported versions      |
| ---------------------------------- | ----------------------- |
| Angular                            | 22                      |
| `@angular/aria` and `@angular/cdk` | 22.3.5                  |
| Tailwind CSS                       | 4.1 or later, below 5   |
| daisyUI                            | 5.8.3 or later, below 6 |
| RxJS                               | 7.4 or later, below 8   |

## Help

Found a bug or missing something? [Open an issue](https://github.com/pranxy/zordon-ui/issues). To work
on the library, see the
[contributor guide](https://github.com/pranxy/zordon-ui/blob/master/CONTRIBUTING.md).

## License

[MIT](https://github.com/pranxy/zordon-ui/blob/master/LICENSE)
