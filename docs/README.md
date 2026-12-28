# Project documentation

The index for people working on Zordon UI. If you want to use the library, start with the
[documentation site](https://pranxy.github.io/zordon-ui/).

## Where things stand

- The v1 API is under active development and nothing has been published to npm yet.
- v1 covers 68 components. The [build plan](../DAISYUI_ANGULAR_BUILD_PLAN.md) is the source of truth
  for their delivery status, and the [maturity policy](contributing/component-maturity.md) defines
  Planned, Preview and Stable.
- Component source that no entry point exports is legacy reference material, not part of the API.
- `ng add` is planned before v1.0 and isn't available yet
  ([ADR 0006](architecture/0006-packaging-and-public-api.md)).
- Supported versions are defined in [ADR 0001](architecture/0001-platform-support.md). Selectors use
  the `zd` prefix.

## Contributing

- [Contributor workflow](../CONTRIBUTING.md)
- [Contribution and compatibility policies](contributing/README.md)
- [Maintainer release workflow](guides/releasing.md)
- [Component documentation template](templates/component-documentation-template.md)
- [Visual story matrix template](templates/visual-story-matrix-template.md)

## Architecture

- [Architecture decisions](architecture/README.md)
- [Package entry-point map](architecture/entry-points.md)
- [Angular Aria adoption and component map](foundations/angular-aria-adoption.md)

## Components

Each component has a specification in [`components/`](components/), for example
[Calendar](components/calendar.md). Most also have an accessibility review and a visual matrix.

## Styling and customization

- [Styling and theming contract](guides/styling-and-theming.md)
- [daisyUI and Tailwind class prefixes](foundations/class-prefixes.md)
- [Global, nested, and component theme scopes](foundations/theme-scopes.md)
- [Global component defaults and local precedence](foundations/component-defaults.md)
- [Host class composition](foundations/host-class-composition.md)
- [Per-instance style overrides](foundations/instance-style-overrides.md)
- [Named parts and slots](foundations/named-parts-and-slots.md)
- [Safe customization and daisyUI internal-variable policy](foundations/safe-customization.md)
- [Typed foundation vocabularies](foundations/typed-vocabularies.md)

## Behavior and accessibility

- [Angular form-control behavior](foundations/form-control-behavior.md)
- [Async action state and cancellation](foundations/async-actions.md)
- [Focus management](foundations/focus-management.md)
- [Live announcements and accessible descriptions](foundations/live-announcements-and-descriptions.md)
- [Stable generated IDs](foundations/stable-ids.md)
- [Dismissal and outside interaction](foundations/dismissal-and-outside-interaction.md)
- [Overlay host, stack, positioning, and scroll policy](foundations/overlay-host-and-positioning.md)
- [Body scroll lock and scrollbar gutters](foundations/body-scroll-lock.md)
- [Directionality and logical placement](foundations/directionality-and-logical-placement.md)
- [Reduced motion and animation state](foundations/reduced-motion.md)

## Testing

- [Unit testing and coverage](testing/unit-testing-and-coverage.md)
- [Browser integration](testing/browser-integration.md)
- [Browser environment fixtures](testing/environment-test-fixtures.md)
- [Testing harnesses and interaction helpers](foundations/testing-harnesses-and-interactions.md)
- [Visual regression](testing/visual-regression.md)
- [SSR and hydration](testing/ssr-and-hydration.md)
- [Packaged consumer compatibility](testing/consumer-compatibility.md)
- [Bundle-size budgets](testing/bundle-size-budgets.md)
- [Manual accessibility review template](testing/manual-accessibility-review-template.md)
