# daisyUI 5.8.3 and Tailwind CSS 4.3.5 upgrade

> **Status:** Complete. T1–T7 are verified, CI passed at `b100edc`, and both [review](daisyui-5.8-upgrade-review.md) findings are fixed.
> **ADRs:** Amends [0001](../../docs/architecture/0001-platform-support.md); follows [0003](../../docs/architecture/0003-styling-and-theming.md)
> **Updated:** 2026-12-27

## Outcome and boundaries

- **Problem and target:** Move daisyUI 5.7.16 → 5.8.3 and Tailwind CSS 4.3.2 → 4.3.5, and fix the three components whose appearance regresses.
- **In scope:** Dependencies, support floor, Steps, Calendar, Breadcrumbs, forced-colors disabled states in Dock and Menu, visual baselines, normative docs, changeset.
- **Out of scope:**
  - Wrappers for new upstream features (paged menu transitions, `--join-r*`, `themecontroller` option).
  - Adopting the daisyUI `.otp`, `.fab` or `.megamenu-*` markup; Zordon OTP and FAB do not use those classes.
  - Removing the Toast centre workaround (see Research).
  - Rewriting dated "daisyUI 5.7.16" evidence in component reviews and progress files.
- **Approach:** Upgrade both packages together, fix the regressions in the library, then review and refresh only the baselines that changed on purpose.

## Key files, evidence, and decisions

| File or source                                                                                                                                                                                      | Why it matters                                        | Decision or plan impact                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- |
| `package.json`, `package-lock.json`                                                                                                                                                                 | Installed 5.7.16 / 4.3.2                              | T1                                                |
| `projects/components/package.json`                                                                                                                                                                  | Peers `daisyui >=5.7.16 <6`, `tailwindcss >=4.1.0 <5` | D1: daisyUI `>=5.8.3 <6`; keep the Tailwind range |
| `tools/consumer-compatibility.mjs`                                                                                                                                                                  | Pins daisyUI 5.7.16 and Tailwind 4.1.7 for both lanes | T1                                                |
| `projects/components/steps/src/steps.ts`, `steps.css`                                                                                                                                               | State colors depend on daisyUI `step-*` rules         | T2                                                |
| `projects/components/calendar/src/calendar.css`                                                                                                                                                     | Day buttons are `.btn` with `aria-current="date"`     | T3                                                |
| `projects/components/breadcrumbs/src/breadcrumbs.ts`                                                                                                                                                | Resets list padding, inherits the new negative margin | T4                                                |
| `projects/components/dock/src/dock.ts`, `menu/src/menu.css`                                                                                                                                         | Disabled items use only opacity in forced colors      | T5                                                |
| [daisyUI changelog](https://github.com/saadeghi/daisyui/blob/master/CHANGELOG.md), [Tailwind changelog](https://github.com/tailwindlabs/tailwindcss/blob/main/CHANGELOG.md), published npm tarballs | Source of the comparison                              | Research                                          |

- **D1 — raise the daisyUI floor to 5.8.3.** daisyUI 5.7.16 with Tailwind 4.3.5 emits `Invalid empty selector` warnings for the Join focus/hover z-index rules and duplicate rules, and upstream fixed both in 5.8.0. The package is still `0.0.0-next.0`, so the cost is low. Alternative: keep 5.7.16 and test two daisyUI versions.

## Research

Method: compared the published component styles of both versions with nesting resolved, then ran both versions side by side in disposable clones.

| Check                                                                      | 5.7.16 / 4.3.2 | 5.8.3 / 4.3.5, no fixes |
| -------------------------------------------------------------------------- | -------------- | ----------------------- |
| Library unit tests                                                         | not rerun      | 398 passed              |
| Browser suite, Chromium                                                    | 208 passed     | 208 passed              |
| Visual suite, Chromium                                                     | 107 passed     | 99 passed, 8 failed     |
| Tooling tests, docs unit tests, API report, type contracts, bundle budgets | not rerun      | passed                  |
| Docs production build and performance policy                               | passed         | passed                  |
| Docs design-system check and SSR suite                                     | not rerun      | passed                  |

Seven of the visual failures are real changes. The eighth (`docs-reference-navigation--light-desktop`) passed when repeated and is treated as a flake.

### Regressions to fix

| Component       | Cause                                                                                                                                                                              | Effect                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| **Steps**       | 5.8 nests `.step-<color>` inside `.steps`, so Tailwind generates it only when `steps` is also a candidate. Our fixture, docs stylesheet and published `@source` list omit `steps`. | All state colors disappear             |
| **Calendar**    | 5.7.38 styles `.btn[aria-current]` as active                                                                                                                                       | Today looks selected when it is not    |
| **Breadcrumbs** | 5.7.28 adds `margin-inline-start: -0.25rem` to `.breadcrumbs` and compensates with list padding, which Zordon resets to 0                                                          | The trail shifts 4px towards the start |

The functional suites did not detect any of these. A prototype of T2–T4 restored the Steps and Breadcrumbs baselines exactly, removed the background from today, and passed 398 unit tests and the 17 Chromium tests for Steps, Calendar, Breadcrumbs and Pagination.

### Intended upstream changes to accept

- **Button, Theme Controller, Join, Carousel examples:** `aria-pressed="true"` and `aria-current` now look active. `ZdButton [pressed]` and `zdThemeButton` therefore gain a visible state.
- **Calendar:** the selected day is slightly darker.
- **Pagination:** the current page is shaded even without `btn-active` compiled.
- **Chat Bubble:** avatars align with the bottom of the bubble.
- **Avatar:** presence dots mirror in RTL.
- **Timeline:** compact snap-icon content stays on the start side.
- **Checkbox:** the tick and dash move slightly.
- **Forced colors:** visible improvements in Progress, Rating, Select, Skeleton, Status, Radio, Toggle, Divider, Timeline and others.
- **Reduced motion:** many component transitions are now guarded upstream.

### Checked, no change needed

- Disabled buttons that are also pressed or current keep their disabled colors.
- Dock and Menu current items already carry the active class, so the new `aria-current` rules change nothing.
- `include` now matches complete names. Every name used in this repository is valid, and the docs sweep showed no missing styles from it.
- The Megamenu bar showcase is unchanged.
- **Toast centre workaround stays.** Upstream now centres correctly with `dir="rtl"` on `<html>`, but was 200px off with a nested `dir="rtl"` container in an LTR page. Zordon's override does not depend on direction.
- **Tailwind 4.3.3–4.3.5** needs no library source change. daisyUI 5.8.3 also compiled with Tailwind 4.1.7.

### Not verified

- Tailwind 4.1.0 locally: Windows Application Control blocked its native binary. The `prefix-floor-compatibility` CI job covers it for Button.
- Firefox, WebKit, packaged consumer lanes, the docs browser/accessibility suites and manual high-contrast review.
- Dark and RTL shots that follow a failed light shot in the same visual test.

## Tasks

#### T1 — Upgrade dependencies and the support floor

- **Change:**
  - Set `daisyui` to `^5.8.3`, and `tailwindcss` and `@tailwindcss/postcss` to `^4.3.5`; refresh the lockfile.
  - Set the library peer to `daisyui >=5.8.3 <6.0.0`; leave the Tailwind peer unchanged.
  - Set the consumer lanes to daisyUI 5.8.3, keeping Tailwind 4.1.7 in `minimum` and using 4.3.5 in `latest`.
  - Amend ADR 0001 with the new floor and the D1 reason.
- **Starts at:** `package.json`, `projects/components/package.json`, `tools/consumer-compatibility.mjs`, `docs/architecture/0001-platform-support.md`
- **Status:** Verified
- **Evidence:** Installed 5.8.3 / 4.3.5 / 4.3.5. Library build, 108 tooling tests, bundle budgets and package dry run passed. All four consumer runs passed (minimum and latest, CSR and SSR).
- **Tests:** existing `tools/*.test.mjs` (compile contract) protect prefix and theme output; consumer lanes protect strict peer installation
- **Verify:**
  - Run `npm ls daisyui tailwindcss @tailwindcss/postcss`; expect 5.8.3 / 4.3.5 / 4.3.5 and no invalid peers.
  - Run `npm run build:lib` and `npm run test:tooling`; expect success.
- **Risk/recovery:** Do not merge T1 without T2–T4. Revert manifests and lockfile together.

#### T2 — Make Steps own its state colors

- **Change:**
  - Extract the existing color choice in `itemClass` into one `itemColor` method.
  - Bind `--step-bg` and `--step-fg` on `.zd-marker` to the matching theme color, as Progress does; keep the `step-*` classes.
  - Set `forced-color-adjust: auto` on `.zd-marker` in forced colors. Without it, an app that compiles `steps` keeps theme colors there.
  - Remove the obsolete color-only stylesheets and the published `@source` instruction for Steps.
- **Starts at:** `projects/components/steps/src/steps.ts`, `steps.css`, `projects/docs/src/app/testing/steps-daisy-fixture.css`, `projects/docs/src/app/pages/styles/steps.daisy.css`, `projects/docs/src/app/content/steps.content.ts`
- **Depends on:** T1
- **Status:** Verified
- **Evidence:** The new marker-color test fails without the fix and passes with it. Steps baselines are unchanged. The API report gained the protected `itemColor` member.
- **Tests:** `e2e/steps.spec.ts` (browser): completed, current, error and custom-color markers have distinct backgrounds, without daisyUI Steps CSS compiled
- **Verify:**
  - Run `npx playwright test --project=chromium e2e/steps.spec.ts`; expect all passing.
  - Run `npx playwright test --project=visual-chromium -g "Steps light desktop"`; expect a pass **without** updating its baselines.

#### T3 — Keep today distinct from the selected date

- **Change:**
  - For `aria-current="date"` with `aria-pressed="false"`, make the background and border transparent outside hover, active and focus-visible.
  - Keep the underline as the marker for today.
- **Starts at:** `projects/components/calendar/src/calendar.css`
- **Depends on:** T1
- **Status:** Verified
- **Evidence:** The today/selected test fails without the fix and passes with it. The first version reset `--btn-bg` and `--btn-border`, which daisyUI renames under a class prefix; the rule now sets the real properties, and a second test compiles daisyUI with a prefix.
- **Tests:** `e2e/calendar.spec.ts` (browser): after another date is selected, today has the same background as an ordinary day and stays underlined
- **Verify:**
  - Run `npx playwright test --project=chromium e2e/calendar.spec.ts`; expect all passing.

#### T4 — Restore Breadcrumbs alignment

- **Change:**
  - Set `margin-inline-start: 0` on the component's `nav`. This works whether or not the application compiles the daisyUI `breadcrumbs` styles.
- **Starts at:** `projects/components/breadcrumbs/src/breadcrumbs.ts`
- **Depends on:** T1
- **Status:** Verified
- **Evidence:** Breadcrumbs baselines and the docs-shell baselines are unchanged. The first version of the fix (list padding) indented the docs shell by 4px and was replaced.
- **Tests:** existing Breadcrumbs visual test protects alignment in light LTR and dark RTL
- **Verify:**
  - Run `npx playwright test --project=visual-chromium -g "Breadcrumbs collapsed"`; expect a pass **without** updating its baselines.
  - Run `npx playwright test --project=chromium e2e/breadcrumbs.spec.ts`; expect all passing.

#### T5 — Show disabled Dock and Menu items in forced colors

- **Change:**
  - Use `GrayText` with full opacity for disabled Dock and Menu items under `forced-colors: active`, as Tabs does. This gap predates the upgrade: our `color: inherit` hides the new upstream Dock fix.
- **Starts at:** `projects/components/dock/src/dock.ts`, `projects/components/menu/src/menu.css`
- **Depends on:** T1
- **Status:** Verified
- **Evidence:** Both new `GrayText` tests fail without the fix and pass with it.
- **Tests:** `e2e/dock.spec.ts` and `e2e/menu.spec.ts` (browser): a disabled item's color differs from an enabled item's in forced colors
- **Verify:**
  - Run `npx playwright test --project=chromium e2e/dock.spec.ts e2e/menu.spec.ts`; expect all passing.

#### T6 — Review visual baselines

- **Change:**
  - Run the visual suite before updating anything and compare each failure with "Intended upstream changes".
  - Update only accepted baselines: Avatar (fixture and showcase), Chat Bubble, Pagination and Calendar are expected.
  - Inspect the dark and RTL images as well as the first failing image.
- **Starts at:** `e2e/__screenshots__`, `docs/testing/visual-regression.md`
- **Depends on:** T2, T3, T4, T5
- **Status:** Verified
- **Evidence:** Eight images updated after comparing each with the original: Avatar (2), Chat Bubble (2), Calendar, Pagination, and Getting Started (2, version text only). Visual suite: 107 passed.
- **Verify:**
  - Run `npm run test:visual` after the targeted updates; expect 107 passed.
- **Risk/recovery:** A blanket update would hide a regression. Steps or Breadcrumbs changes mean T2 or T4 is incomplete.

#### T7 — Update documentation and release note

- **Change:**
  - Update version statements in `README.md`, the styling guide, Getting Started, Styling and Theming, and `projects/docs/DESIGN_SYSTEM.md`.
  - Document that `pressed` is now visible in the Button docs, and correct the upstream motion inventory in `docs/foundations/reduced-motion.md`.
  - Add a changeset covering the new floor and the Steps, Calendar, Breadcrumbs, Dock and Menu fixes.
- **Starts at:** `docs/guides/styling-and-theming.md`, `docs/components/button.md`, `projects/docs/src/app/content/getting-started.content.ts`, `projects/docs/src/app/pages/styling-and-theming.component.ts`, `.changeset/`
- **Depends on:** T1–T5
- **Status:** Verified
- **Evidence:** Docs link, performance and design-system checks passed; changeset `fresh-daisies-bloom.md` added. After the review, Getting Started also states the supported Angular and Node versions.
- **Tests:** no new automation; this is static text covered by docs builds and link checks
- **Verify:**
  - Run `git grep -n "5\.7\.16" -- README.md docs/guides docs/architecture projects/docs projects/components/package.json tools`; expect no current-support claims.
  - Run `npm run format:check`; expect success.

## Final acceptance

- **Checks:**
  - `npm run lint:lib`, `npm run lint:docs`, `npm run test:lib:coverage`, `npm run test:lib:types`, `npm run test:docs`, `npm run test:tooling`
  - `npm run build:lib`, then `npm run check:api`, `npm run check:bundle-size`, `npm run release:package-dry-run`
  - `npm run test:browser:all`, `npm run test:visual`, `npm run test:ssr`, `npm run test:docs:ssr`
  - `npm run test:consumer -- minimum` and `npm run test:consumer -- latest`, each also with `--ssr`
  - CI `prefix-floor-compatibility` passes with Tailwind 4.1.0
- **End state:** Both packages are upgraded, the three regressions are fixed with tests that detect them, and every changed baseline has been reviewed.
- **Deferrals or blockers:** Manual high-contrast and screen-reader review stays under the existing component gates.

## Handoff

- **Next action:** None for this upgrade.
- **Reviews:** Two independent reviewers covered `19b7225..b100edc`. F1 (Calendar with a prefix) and F2 (Getting Started versions) are fixed; see the [report](daisyui-5.8-upgrade-review.md).
- **Complexity:** Smallest fixes chosen: one method and two bindings for Steps, one rule for Calendar, one declaration for Breadcrumbs.
- **Deviations:**
  - T4 resets the margin instead of adding padding, for the reason in its evidence.
  - The Pagination test fixture CSS is split into Button and Join files. daisyUI 5.8.3 took it from 7.90 to 9.94 kB, over the 8 kB SSR error budget; the budget is unchanged.
- **Final checks (local, Windows):** 398 library and 41 docs unit tests, lint, types and API report passed. Browser results: Chromium 212, visual 107, Firefox 209 passed with 3 skipped, SSR 29, docs suites 68.
- **Existing issues, also present with the old versions:**
  - WebKit: 4 tests failed on both versions. They were fixed after the upgrade, together with Safari defects in Dropdown, Megamenu, FAB and Modal. The full WebKit suite then passed (212 passed, 3 skipped).
  - `npm run format:check` reports 769 files on this Windows checkout because of CRLF line endings. With `--end-of-line auto`, all files pass.
- **Observed once:** Node crashed with a segmentation fault during one SSR build; the next three builds passed.
- **Local runs:** Port 4300 may be taken by Docker, and Playwright then reuses that server. Set `PLAYWRIGHT_BASE_URL` to a free port.
