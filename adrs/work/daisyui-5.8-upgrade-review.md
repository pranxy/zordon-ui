# Code review: daisyUI 5.8.3 upgrade and Safari fixes

Status: Clear. Both findings are fixed.
Date: 2026-12-26. Closed: 2026-12-27.

## Review constraints

| Axis             | Selection                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Target           | `19b7225..b100edc`                                                                                                    |
| Baseline         | [Upgrade plan](daisyui-5.8-upgrade.md), ADRs 0001 and 0003. The Safari fixes were approved separately.                |
| Scope            | Full plan and implementation                                                                                          |
| Independence     | Two fresh read-only reviewers who did not write the code. The author of the code confirmed and scored their findings. |
| Validation/tools | Source and cascade reading, hosted CI results, one Chromium reproduction for F1. Reviewers ran no test suites.        |

## Findings

### F1 — S2, C3 — Today still looks active in Calendar with a daisyUI prefix

- **Authority:** T3, and the supported prefix contract in `docs/foundations/class-prefixes.md`.
- **Location:** `projects/components/calendar/src/calendar.css:58`
- **Evidence:** The rule resets `--btn-bg` and `--btn-border`. daisyUI also prefixes those variables, so with `d-` the button reads `--d-btn-bg`. Compiled with daisyUI 5.8.3 and measured in Chromium, today's background is transparent without a prefix and `oklab(0.931 0 0)` with `d-`, the same as a pressed ghost button.
- **Impact:** Applications with a daisyUI prefix keep the regression that T3 fixes, and the Calendar line in the changeset is untrue for them. The effect is visual only.
- **Smallest safe fix:** Set `background-color` and `border-color` to `transparent` in the same rule. The same measurement gives a transparent background with and without a prefix. Add a regression test that uses a prefix.

### F2 — S3, C3 — Getting Started lists unsupported Angular and Node versions

- **Authority:** ADR 0001. This predates the reviewed range, but T7 edited the line between the two values.
- **Location:** `projects/docs/src/app/content/getting-started.content.ts:9` and `:12`
- **Evidence:** The page says Angular `≥ 21.0` and Node `≥ 20.19`. The library requires Angular `>=22.0.0 <23.0.0`, and ADR 0001 requires Node 22.22.3+ or 24.15.0+.
- **Impact:** Someone on Angular 21 who follows the main installation page gets a peer dependency conflict.
- **Smallest safe fix:** Correct both values and the example in `projects/docs/DESIGN_SYSTEM.md:160`, then review the two Getting Started baselines.

## Closure

- **F1 — resolved.** The rule sets `background-color` and `border-color`. The new test compiles daisyUI with the `d-` prefix, fails without the fix, and passes in Chromium, Firefox and WebKit.
- **F2 — resolved.** Getting Started and the design-system example state the ADR 0001 versions. The Getting Started baselines were compared with the originals and updated.
- The author of the code closed the findings from this evidence; the reviewers did not run a second round.

## Plan compliance matrix

Statuses are those at `b100edc`, before the fixes above.

| Authority item                                                       | Evidence                                                                                                                           | Status   |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- |
| T1 Dependencies and floor                                            | Installed versions, peers, consumer lanes and ADR agree. The lockfile keeps every platform package.                                | Complete |
| T2 Steps                                                             | Colors come from theme tokens; the test runs without daisyUI Steps CSS; baselines unchanged.                                       | Complete |
| T3 Calendar                                                          | Works without a prefix, fails with one (F1).                                                                                       | Partial  |
| T4 Breadcrumbs                                                       | Margin reset; baselines unchanged.                                                                                                 | Complete |
| T5 Dock and Menu                                                     | Tests compare with the computed `GrayText` color.                                                                                  | Complete |
| T6 Baselines                                                         | Eight images changed. Those compared match the intended changes.                                                                   | Complete |
| T7 Documentation                                                     | Version text, motion inventory and changesets checked against the source; F2 remains.                                              | Partial  |
| Lint, unit, types, tooling, build, API, bundle size, package dry run | Passed in CI at `b100edc`.                                                                                                         | Complete |
| `test:browser:all`                                                   | Chromium passed in CI. WebKit passed locally on the final code. The last full Firefox run predates the final Modal and test edits. | Partial  |
| Visual, SSR and documentation suites                                 | Passed in CI at `b100edc`.                                                                                                         | Complete |
| Consumer lanes and `prefix-floor-compatibility`                      | Passed in CI at `b100edc`.                                                                                                         | Complete |
| Non-goals                                                            | No new wrappers or upstream markup; the Toast workaround stays.                                                                    | Complete |

The Pagination fixture split is a documented deviation that affects only a test fixture.

## Verdicts

1. **Plan quality:** Good. It found the real regressions, but T3 named the internal variables to reset and missed that daisyUI prefixes them.
2. **Compliance:** Strong, with two partial tasks (F1, F2).
3. **Quality beyond the plan:** No material defect found in the Dropdown, Megamenu, FAB and Modal changes. Pressing and dragging away can leave a panel open, but the trigger, Escape and an outside click still close it.
4. **Tests:** The reduced-motion, single-step tap and paused-clock edits do not weaken the assertions. No test covers Calendar with a prefix.

## Limitations

- The Safari fixes were tested with Playwright WebKit, not on a real Safari device.
- CI runs only Chromium on push. The Modal scroll test therefore cannot detect a regression there. The manual browser audit last ran on 2026-09-21 and failed, before this range.
- Manual high-contrast and screen-reader review stays deferred, as the plan states.
