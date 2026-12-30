# Architecture Decisions

These records define the v1 architecture for `@pranxy/zordon-ui`. They are intentionally based on the product goals and current platform guidance rather than the legacy component implementations in this repository.

| ADR                                                        | Decision                                             | Status                              |
| ---------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------- |
| [0001](0001-platform-support.md)                           | Platform and compatibility policy                    | Accepted                            |
| [0002](0002-component-api-and-composition.md)              | Component API and composition conventions            | Accepted                            |
| [0003](0003-styling-and-theming.md)                        | daisyUI styling, theming, and customization          | Accepted                            |
| [0004](0004-overlays-and-angular-cdk.md)                   | Overlay infrastructure and Angular CDK               | Accepted                            |
| [0005](0005-forms.md)                                      | Angular Forms integration                            | Accepted                            |
| [0006](0006-packaging-and-public-api.md)                   | Packaging, entry points, and public API              | Accepted                            |
| [0007](0007-accessibility-ssr-and-localization.md)         | Accessibility, SSR, localization, and directionality | Accepted                            |
| [0008](0008-angular-aria.md)                               | Angular Aria headless interaction foundation         | Accepted                            |
| [0009](0009-shared-overlay-runtime.md)                     | One packaged overlay runtime                         | Accepted                            |
| [0010](0010-modal-native-and-overlay.md)                   | Native Modal and explicit overlay backend            | Accepted                            |
| [0011](0011-theme-controller-scoped-preferences.md)        | Scoped Theme Controller preferences                  | Accepted                            |
| [0012](0012-inline-alert-dismissal.md)                     | Inline Alert semantics and controlled dismissal      | Accepted                            |
| [0013](0013-loading-status-and-motion.md)                  | Loading status, delay and static motion fallback     | Accepted                            |
| [0014](0014-native-progress-and-buffer.md)                 | Native Progress and decorative buffering             | Accepted                            |
| [0015](0015-radial-progress-semantics.md)                  | Radial Progress semantics and projected content      | Accepted                            |
| [0016](0016-skeleton-artwork-and-busy-regions.md)          | Skeleton artwork and busy regions                    | Accepted                            |
| [0017](0017-toast-outlet-and-announcements.md)             | Toast outlet and local announcements                 | Accepted                            |
| [0018](0018-accordion-aria-composition.md)                 | Accordion Aria composition                           | Accepted, partly superseded by 0031 |
| [0019](0019-breadcrumbs-native-navigation.md)              | Breadcrumbs native navigation                        | Accepted                            |
| [0020](0020-dock-native-navigation.md)                     | Dock native navigation and placement                 | Accepted                            |
| [0021](0021-megamenu-dropdown-composition.md)              | Megamenu Dropdown composition and Aria command bar   | Accepted                            |
| [0022](0022-menu-native-navigation-and-aria-tree.md)       | Menu native navigation and Aria Tree                 | Accepted                            |
| [0023](0023-navbar-native-layout-and-controlled-panels.md) | Navbar native layout and controlled panels           | Accepted                            |
| [0024](0024-pagination-state-and-native-navigation.md)     | Pagination state and native navigation               | Accepted                            |
| [0025](0025-steps-native-progress-and-wizard-ownership.md) | Steps native progress and wizard ownership           | Accepted                            |
| [0026](0026-tabs-aria-and-controlled-panels.md)            | Tabs Aria interaction and controlled panels          | Accepted                            |
| [0027](0027-drawer-modal-composition.md)                   | Drawer with shared Modal lifetime                    | Accepted                            |
| [0028](0028-accordion-exit-animation.md)                   | Accordion visual exit before hiding                  | Accepted                            |
| [0029](0029-table-aria-and-cdk-composition.md)             | Native Table, Aria interaction and CDK rendering     | Accepted, partly superseded by 0030 |
| [0030](0030-data-table-typed-renderer.md)                  | Table that draws rows from typed columns             | Accepted                            |
| [0031](0031-accordion-item-component.md)                   | Accordion item owns its heading, trigger and panel   | Accepted                            |

## Applied architecture maps

- [Package entry-point map](entry-points.md)
- [Styling and theming contract](../guides/styling-and-theming.md)
- [Angular Aria adoption and component map](../foundations/angular-aria-adoption.md)
- [Testing harness and interaction-helper foundation](../foundations/testing-harnesses-and-interactions.md)
- [Angular form-control behavior](../foundations/form-control-behavior.md)
- [Async action state and cancellation](../foundations/async-actions.md)
- [Public API review](../contributing/api-review.md)
- [Deprecation and breaking changes](../contributing/deprecation-policy.md)
- [Component maturity](../contributing/component-maturity.md)

## Decision process

- Decisions that change the public API, dependency model, supported platform, or accessibility behavior require an ADR.
- Superseded decisions remain in this directory and link to their replacement.
- Component-specific choices belong in component specifications unless they change a shared convention.
- The package license remains a product-owner decision and is not inferred by these ADRs.
