import { CalendarGridProbeComponent } from './calendar-grid-probe.component';
import { CdkMonitorFocus, CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { type Direction, Dir, Directionality } from '@angular/cdk/bidi';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  ViewContainerRef,
  ViewEncapsulation,
  viewChild,
} from '@angular/core';
import { ZdTheme } from '@pranxy/zordon-ui';
import { ZdAura } from '@pranxy/zordon-ui/aura';
import { ZdAvatar, ZdAvatarGroup } from '@pranxy/zordon-ui/avatar';
import { ZdBadge } from '@pranxy/zordon-ui/badge';
import { ZdButton } from '@pranxy/zordon-ui/button';
import { ZdCard, ZdCardActions, ZdCardBody, ZdCardTitle } from '@pranxy/zordon-ui/card';
import { ZdCarousel, ZdCarouselItem } from '@pranxy/zordon-ui/carousel';
import { ZdCollapse, ZdCollapseContent, ZdCollapseTitle } from '@pranxy/zordon-ui/collapse';
import { ZdCountdown } from '@pranxy/zordon-ui/countdown';
import { ZdDiff, ZdDiffItem1, ZdDiffItem2, ZdDiffResizer } from '@pranxy/zordon-ui/diff';
import {
  ZdChat,
  ZdChatBubble,
  ZdChatFooter,
  ZdChatHeader,
  ZdChatImage,
} from '@pranxy/zordon-ui/chat-bubble';
import { ZdDivider } from '@pranxy/zordon-ui/divider';
import { ZdFieldset, ZdFieldsetLabel, ZdFieldsetLegend } from '@pranxy/zordon-ui/fieldset';
import { ZdFooter, ZdFooterTitle } from '@pranxy/zordon-ui/footer';
import { ZdHero, ZdHeroContent, ZdHeroOverlay } from '@pranxy/zordon-ui/hero';
import { ZdIndicator, ZdIndicatorItem } from '@pranxy/zordon-ui/indicator';
import { ZdJoin, ZdJoinItem } from '@pranxy/zordon-ui/join';
import { ZdMask } from '@pranxy/zordon-ui/mask';
import { ZdBrowserMockup, ZdBrowserMockupToolbar } from '@pranxy/zordon-ui/browser-mockup';
import { ZdCodeMockup } from '@pranxy/zordon-ui/code-mockup';
import { ZdCheckbox } from '@pranxy/zordon-ui/checkbox';
import { ZdFileInput } from '@pranxy/zordon-ui/file-input';
import { ZdFilter, ZdFilterItem, ZdFilterReset } from '@pranxy/zordon-ui/filter';
import { ZdRange } from '@pranxy/zordon-ui/range';
import { ZdRating, ZdRatingHidden } from '@pranxy/zordon-ui/rating';
import { ZdRadio } from '@pranxy/zordon-ui/radio';
import { ZdSelect } from '@pranxy/zordon-ui/select';
import { ZdTextInput } from '@pranxy/zordon-ui/text-input';
import { ZdTextarea } from '@pranxy/zordon-ui/textarea';
import { ZdToggle } from '@pranxy/zordon-ui/toggle';
import { ZdValidator, ZdValidatorHint } from '@pranxy/zordon-ui/validator';
import { ZdOtp } from '@pranxy/zordon-ui/otp';
import { ZdHover3d } from '@pranxy/zordon-ui/hover-3d';
import { ZdHoverGallery } from '@pranxy/zordon-ui/hover-gallery';
import { ZdList, ZdListColGrow, ZdListColWrap, ZdListRow } from '@pranxy/zordon-ui/list';
import { ZdTable } from '@pranxy/zordon-ui/table';
import { ZdTextRotate } from '@pranxy/zordon-ui/text-rotate';
import { ZdStack } from '@pranxy/zordon-ui/stack';
import {
  ZdTimeline,
  ZdTimelineBox,
  ZdTimelineEnd,
  ZdTimelineMiddle,
  ZdTimelineStart,
} from '@pranxy/zordon-ui/timeline';
import { ZdKbd } from '@pranxy/zordon-ui/kbd';
import { ZdFloatingLabel, ZdLabel } from '@pranxy/zordon-ui/label';
import { ZdLink } from '@pranxy/zordon-ui/link';
import { ZdStatus } from '@pranxy/zordon-ui/status';
import { ZdStat, ZdStatDesc, ZdStatTitle, ZdStats, ZdStatValue } from '@pranxy/zordon-ui/stat';

import { ɵZdOverlayCoordinator as ZdOverlayCoordinator } from '@pranxy/zordon-ui/internal-overlay';
import type { ZdOverlayHandle } from '@pranxy/zordon-ui/internal-overlay';
import { AsyncActionProbeComponent } from './async-action-probe.component';

@Component({
  selector: 'docs-theme-host-fixture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `Theme host fixture`,
})
class ThemeHostFixtureComponent {}

@Component({
  host: {
    'data-testid': 'positioned-overlay-panel',
    'class': 'block h-20 w-32 rounded-box border bg-base-100 p-3 shadow',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `Positioned overlay
    <output data-testid="positioned-overlay-direction">{{ directionality.valueSignal() }}</output>`,
})
class PositionedOverlayPanelComponent {
  protected readonly directionality = inject(Directionality);
}

@Component({
  host: {
    'data-testid': 'scroll-lock-panel',
    'class':
      'fixed right-4 top-20 h-64 w-64 overflow-auto rounded-box border bg-base-100 p-4 shadow',
    'style':
      'position: fixed; top: 5rem; right: 1rem; width: 16rem; height: 16rem; overflow: auto; padding: 1rem;',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div style="height: 120vh">
    Blocking overlay with an independently scrollable panel
  </div>`,
})
class ScrollLockPanelComponent {}

/**
 * Loads the daisyUI classes only this fixture renders (Avatar, Badge, Card, Divider modifiers,
 * Link), which the site's global stylesheet no longer compiles. Unencapsulated, so they cascade
 * exactly as they did from the global stylesheet.
 */
@Component({
  selector: 'docs-browser-fixture-daisy-styles',
  template: '',
  styleUrls: [
    './browser-avatar-badge-fixture.css',
    './browser-card-fixture.css',
    './browser-divider-link-fixture.css',
    './browser-themes-fixture.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
})
class BrowserFixtureDaisyStylesComponent {}

@Component({
  selector: 'docs-browser-test-fixture',
  imports: [
    BrowserFixtureDaisyStylesComponent,
    CalendarGridProbeComponent,
    AsyncActionProbeComponent,
    CdkConnectedOverlay,
    CdkMonitorFocus,
    CdkOverlayOrigin,
    CdkTrapFocus,
    Dir,
    RouterLink,
    RouterLinkActive,
    ThemeHostFixtureComponent,
    ZdAura,
    ZdAvatar,
    ZdAvatarGroup,
    ZdBadge,
    ZdButton,
    ZdCard,
    ZdCardActions,
    ZdCardBody,
    ZdCardTitle,
    ZdCarousel,
    ZdCarouselItem,
    ZdCollapse,
    ZdCollapseContent,
    ZdCollapseTitle,
    ZdCountdown,
    ZdDiff,
    ZdDiffItem1,
    ZdDiffItem2,
    ZdDiffResizer,
    ZdChat,
    ZdChatBubble,
    ZdChatFooter,
    ZdChatHeader,
    ZdChatImage,
    ZdDivider,
    ZdFieldset,
    ZdFieldsetLabel,
    ZdFieldsetLegend,
    ZdFooter,
    ZdFooterTitle,
    ZdHero,
    ZdHeroContent,
    ZdHeroOverlay,
    ZdIndicator,
    ZdIndicatorItem,
    ZdJoin,
    ZdJoinItem,
    ZdMask,
    ZdBrowserMockup,
    ZdBrowserMockupToolbar,
    ZdCodeMockup,
    ZdCheckbox,
    ZdFileInput,
    ZdFilter,
    ZdFilterItem,
    ZdFilterReset,
    ZdRange,
    ZdRating,
    ZdRatingHidden,
    ZdRadio,
    ZdSelect,
    ZdTextInput,
    ZdTextarea,
    ZdToggle,
    ZdValidator,
    ZdValidatorHint,
    ZdOtp,
    ZdHover3d,
    ZdHoverGallery,
    ZdList,
    ZdListColGrow,
    ZdListColWrap,
    ZdListRow,
    ZdTable,
    ZdTextRotate,
    ZdStack,
    ZdTimeline,
    ZdTimelineBox,
    ZdTimelineEnd,
    ZdTimelineMiddle,
    ZdTimelineStart,
    ZdKbd,
    ZdFloatingLabel,
    ZdLabel,
    ZdLink,
    ZdStatus,
    ZdStat,
    ZdStatDesc,
    ZdStatTitle,
    ZdStats,
    ZdStatValue,
    ZdTheme,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: [
    './range-fixture.css',
    './aura-fixture.css',
    './carousel-fixture.css',
    './collapse-fixture.css',
  ],
  host: {
    'data-testid': 'browser-test-fixture',
  },
  styles: `
    [data-theme='corporate'] {
      --radius-box: 0.25rem;
    }
    [data-theme='cupcake'] {
      --radius-box: 1rem;
    }
    [data-theme='zordon-visual'] {
      --radius-box: 1.25rem;
    }

    @media (prefers-reduced-motion: reduce) {
      [data-zd-aura],
      [data-zd-aura]::before,
      [data-zd-aura]::after {
        animation: none !important;
      }
    }

    .zd-motion-probe {
      transform: none;
      transition: none;
    }

    .zd-motion-probe[data-active='true'] {
      background-color: var(--color-accent);
      color: var(--color-accent-content);
    }

    [data-testid='select-contract'] select,
    [data-testid='text-input-contract'] input,
    [data-testid='textarea-contract'] textarea,
    [data-testid='validator-contract'] input {
      min-block-size: 2.75rem;
      padding-inline: 0.75rem;
      border: 1px solid var(--color-primary);
      border-radius: var(--radius-field);
      background: var(--color-base-100);
      color: var(--color-base-content);
    }

    [data-testid='select-contract'] select[multiple] {
      min-block-size: 7rem;
      padding-block: 0.5rem;
    }

    [data-testid='textarea-contract'] textarea {
      padding-block: 0.75rem;
      resize: vertical;
    }

    @media (prefers-reduced-motion: no-preference) {
      .zd-motion-probe {
        transition:
          transform 200ms ease-out,
          background-color 200ms ease-out;
      }

      .zd-motion-probe[data-active='true'] {
        transform: translateX(1rem);
      }
    }
  `,
  template: `
    <docs-browser-fixture-daisy-styles />
    <article class="grid max-w-2xl gap-8">
      <header>
        <h1 class="text-3xl font-bold">Browser integration fixture</h1>
        <p>Stable native controls for browser-test infrastructure.</p>
      </header>

      <section aria-labelledby="focus-heading" class="grid gap-3">
        <h2 id="focus-heading" class="text-xl font-semibold">Keyboard focus</h2>
        <div class="flex gap-2">
          <button class="btn" data-testid="focus-first" type="button">First focus target</button>
          <button class="btn" data-testid="focus-second" type="button">Second focus target</button>
        </div>
      </section>

      <section aria-labelledby="range-heading" class="grid gap-3" data-testid="range-contract">
        <h2 id="range-heading" class="text-xl font-semibold">Native Range behavior</h2>
        <label for="range-example">Volume</label>
        <input
          id="range-example"
          type="range"
          zdRange
          color="primary"
          size="lg"
          min="0"
          max="10"
          step="2"
          value="4"
          data-testid="range-example"
        />
        <label for="range-vertical">Vertical volume</label>
        <input
          id="range-vertical"
          type="range"
          zdRange
          vertical
          min="0"
          max="10"
          value="4"
          data-testid="range-vertical"
        />
      </section>

      <section aria-labelledby="rating-heading" class="grid gap-3" data-testid="rating-contract">
        <h2 id="rating-heading" class="text-xl font-semibold">Native Rating behavior</h2>
        <fieldset>
          <legend>Service rating</legend>
          <div zdRating size="lg" style="gap: 24px" data-testid="rating-example">
            <input
              zdRatingHidden
              type="radio"
              name="rating"
              value="0"
              aria-label="Clear rating"
              style="width: 24px; height: 24px"
              data-testid="rating-clear"
            />
            <input
              type="radio"
              name="rating"
              value="1"
              aria-label="1 star"
              style="width: 24px; height: 24px"
            />
            <input
              type="radio"
              name="rating"
              value="2"
              aria-label="2 stars"
              style="width: 24px; height: 24px"
            />
            <input
              type="radio"
              name="rating"
              value="3"
              aria-label="3 stars"
              style="width: 24px; height: 24px"
              checked
            />
            <input
              type="radio"
              name="rating"
              value="4"
              aria-label="4 stars"
              style="width: 24px; height: 24px"
            />
            <input
              type="radio"
              name="rating"
              value="5"
              aria-label="5 stars"
              style="width: 24px; height: 24px"
            />
          </div>
        </fieldset>
      </section>

      <section aria-labelledby="select-heading" class="grid gap-3" data-testid="select-contract">
        <h2 id="select-heading" class="text-xl font-semibold">Native Select behavior</h2>
        <label for="select-example">Deployment environment</label>
        <select
          id="select-example"
          zdSelect
          color="primary"
          zdSize="lg"
          data-testid="select-example"
        >
          <option value="development">Development</option>
          <option selected value="staging">Staging</option>
          <option value="production">Production</option>
        </select>
        <label for="select-multiple">Regions</label>
        <select id="select-multiple" zdSelect multiple data-testid="select-multiple">
          <optgroup label="Primary region">
            <option selected value="eu">Europe</option>
          </optgroup>
          <optgroup label="Additional region">
            <option value="us">United States</option>
          </optgroup>
        </select>
      </section>

      <section
        aria-labelledby="text-input-heading"
        class="grid gap-3"
        data-testid="text-input-contract"
      >
        <h2 id="text-input-heading" class="text-xl font-semibold">Native Text Input behavior</h2>
        <label for="text-input-example">Work email</label>
        <input
          id="text-input-example"
          zdTextInput
          color="primary"
          zdSize="lg"
          type="email"
          value="person@example.com"
          data-testid="text-input-example"
        />
        <label for="text-input-password">Password</label>
        <input
          id="text-input-password"
          zdTextInput
          type="password"
          autocomplete="current-password"
          data-testid="text-input-password"
        />
      </section>

      <section
        aria-labelledby="textarea-heading"
        class="grid gap-3"
        data-testid="textarea-contract"
      >
        <h2 id="textarea-heading" class="text-xl font-semibold">Native Textarea behavior</h2>
        <label for="textarea-example">Release notes</label>
        <textarea
          id="textarea-example"
          zdTextarea
          color="primary"
          size="lg"
          rows="4"
          maxlength="280"
          data-testid="textarea-example"
        >
Initial release note</textarea>
      </section>

      <section aria-labelledby="toggle-heading" class="grid gap-3" data-testid="toggle-contract">
        <h2 id="toggle-heading" class="text-xl font-semibold">Native Toggle behavior</h2>
        <label for="toggle-example">Enable release notifications</label>
        <input
          id="toggle-example"
          type="checkbox"
          zdToggle
          color="primary"
          size="lg"
          checked
          data-testid="toggle-example"
        />
      </section>

      <section
        aria-labelledby="validator-heading"
        class="grid gap-3"
        data-testid="validator-contract"
      >
        <h2 id="validator-heading" class="text-xl font-semibold">Native Validator behavior</h2>
        <label for="validator-example">Account code</label>
        <input
          id="validator-example"
          zdValidator
          required
          aria-describedby="validator-hint"
          data-testid="validator-example"
        />
        <p id="validator-hint" zdValidatorHint>Enter an account code.</p>
      </section>

      <docs-calendar-grid-probe />
      <section aria-labelledby="otp-heading" class="grid gap-3" data-testid="otp-contract">
        <h2 id="otp-heading" class="text-xl font-semibold">One-time password</h2>
        <zd-otp length="4" data-testid="otp-example" ariaLabel="Verification code" />
      </section>

      <section aria-labelledby="button-heading" class="grid gap-3" data-testid="button-contract">
        <h2 id="button-heading" class="text-xl font-semibold">Native Button behavior</h2>
        <div class="flex flex-wrap gap-2">
          <button
            zdButton
            color="primary"
            data-testid="button-pressed"
            type="button"
            [pressed]="buttonPressed()"
            (click)="buttonPressed.update(pressed => !pressed)"
          >
            Toggle saved state
          </button>
          <button
            zdButton
            color="accent"
            data-testid="button-loading"
            type="button"
            [loading]="buttonLoading()"
            (click)="buttonLoadingClicks.update(clicks => clicks + 1)"
          >
            {{ buttonLoading() ? 'Saving changes' : 'Save changes' }}
          </button>
          <button
            class="btn w-fit"
            data-testid="button-toggle-loading"
            type="button"
            (click)="buttonLoading.update(loading => !loading)"
          >
            Toggle Button loading
          </button>
          <a
            zdButton
            href="#button-link-target"
            data-testid="button-disabled-link"
            [disabled]="buttonLinkDisabled()"
            (click)="buttonLinkClicks.update(clicks => clicks + 1)"
          >
            Unavailable settings
          </a>
          <button
            class="btn w-fit"
            data-testid="button-toggle-link"
            type="button"
            (click)="buttonLinkDisabled.update(disabled => !disabled)"
          >
            Toggle link availability
          </button>
        </div>
        <form data-testid="button-form" (submit)="submitButtonForm($event)">
          <label for="button-native-value">Native Button value</label>
          <input
            id="button-native-value"
            data-testid="button-native-value"
            name="button-value"
            value="hydrated"
          />
          <button zdButton color="success" data-testid="button-submit" type="submit">
            Submit native form
          </button>
          <input zdButton data-testid="button-reset" type="reset" value="Reset native form" />
        </form>
        <output data-testid="button-loading-clicks"
          >Loading clicks: {{ buttonLoadingClicks() }}</output
        >
        <output data-testid="button-link-clicks">Link clicks: {{ buttonLinkClicks() }}</output>
        <output data-testid="button-submit-count">Button submits: {{ buttonSubmits() }}</output>
        <span id="button-link-target" tabindex="-1">Settings target</span>
      </section>

      <section aria-labelledby="link-heading" class="grid gap-3" data-testid="link-contract">
        <h2 id="link-heading" class="text-xl font-semibold">Native Link behavior</h2>
        <a zdLink data-testid="link-native" hover href="#link-target"> Read native link details </a>
        <a
          zdLink
          data-testid="link-router"
          routerLink="/__zordon-tests__/browser"
          routerLinkActive="is-current"
          ariaCurrentWhenActive="page"
        >
          Current fixture route
        </a>
        <a
          zdLink
          data-testid="link-disabled"
          href="#link-target"
          [disabled]="linkDisabled()"
          (click)="linkClicks.update(clicks => clicks + 1)"
        >
          Unavailable link details
        </a>
        <button class="btn w-fit" data-testid="link-toggle" type="button" (click)="toggleLink()">
          Toggle Link availability
        </button>
        <a
          zdLink
          data-testid="link-external"
          href="https://example.com/release-notes"
          rel="noopener noreferrer"
          target="_blank"
        >
          Release notes (opens in a new window)
        </a>
        <output data-testid="link-clicks">Link clicks: {{ linkClicks() }}</output>
        <span id="link-target" tabindex="-1">Link target</span>
      </section>

      <section aria-labelledby="divider-heading" class="grid gap-3" data-testid="divider-contract">
        <h2 id="divider-heading" class="text-xl font-semibold">Native Divider behavior</h2>
        <div class="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <p>Shipping</p>
          <div
            zdDivider
            color="primary"
            orientation="horizontal"
            placement="end"
            data-testid="divider-labeled"
          >
            OR
          </div>
          <p>Pickup</p>
        </div>
        <hr zdDivider color="neutral" data-testid="divider-hr" />
        <div zdDivider aria-hidden="true" data-testid="divider-decorative"></div>
      </section>

      <section aria-labelledby="label-heading" class="grid gap-3" data-testid="label-contract">
        <h2 id="label-heading" class="text-xl font-semibold">Native Label behavior</h2>
        <label zdLabel for="label-email" data-testid="label-explicit">Email address</label>
        <input class="input" id="label-email" type="email" />
        <label zdLabel data-testid="label-implicit"
          >Accept updates <input class="checkbox" type="checkbox"
        /></label>
        <label zdFloatingLabel data-testid="label-floating"
          ><span>Full name</span><input class="input" placeholder="Full name"
        /></label>
      </section>

      <section
        aria-labelledby="fieldset-heading"
        class="grid gap-3"
        data-testid="fieldset-contract"
      >
        <h2 id="fieldset-heading" class="text-xl font-semibold">Native Fieldset behavior</h2>
        <fieldset
          zdFieldset
          aria-describedby="fieldset-help fieldset-error"
          disabled
          data-testid="fieldset-native"
        >
          <legend zdFieldsetLegend>
            Delivery method
            <input aria-label="Legend exemption example" data-testid="fieldset-legend-control" />
          </legend>
          <label zdFieldsetLabel for="fieldset-method">Email</label>
          <input
            aria-describedby="fieldset-help fieldset-error"
            class="input"
            id="fieldset-method"
            type="email"
          />
          <p id="fieldset-help">We only use this to send the delivery confirmation.</p>
          <p id="fieldset-error" role="alert">Enter a delivery email.</p>
          <fieldset zdFieldset data-testid="fieldset-nested">
            <legend zdFieldsetLegend>Confirmation</legend>
            <label zdFieldsetLabel for="fieldset-confirmation">Confirm email</label>
            <input class="input" id="fieldset-confirmation" type="email" />
          </fieldset>
        </fieldset>
      </section>

      <section
        aria-labelledby="hover-3d-heading"
        class="grid gap-3"
        data-testid="hover-3d-contract"
      >
        <h2 id="hover-3d-heading" class="text-xl font-semibold">Native Hover 3D behavior</h2>
        <a zdHover3d class="w-60" data-testid="hover-3d-example" href="#hover-3d-target">
          <figure class="rounded-box bg-primary p-8 text-primary-content">Product preview</figure>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
          <div aria-hidden="true"></div>
        </a>
        <span id="hover-3d-target" tabindex="-1">Hover 3D target</span>
      </section>

      <section
        aria-labelledby="hover-gallery-heading"
        class="grid gap-3"
        data-testid="hover-gallery-contract"
      >
        <h2 id="hover-gallery-heading" class="text-xl font-semibold">
          Native Hover Gallery behavior
        </h2>
        <figure zdHoverGallery class="w-60" data-testid="hover-gallery-example">
          <img
            alt="Blue product angle"
            src="https://placehold.co/480x320/2563eb/ffffff?text=Blue"
          />
          <img
            alt="Purple product angle"
            src="https://placehold.co/480x320/7c3aed/ffffff?text=Purple"
          />
          <img
            alt="Green product angle"
            src="https://placehold.co/480x320/059669/ffffff?text=Green"
          />
        </figure>
      </section>

      <section aria-labelledby="list-heading" class="grid gap-3" data-testid="list-contract">
        <h2 id="list-heading" class="text-xl font-semibold">Native List behavior</h2>
        <ul
          zdList
          aria-label="Recently played tracks"
          class="rounded-box bg-base-100 shadow"
          data-testid="list-example"
        >
          <li zdListRow data-testid="list-row-example">
            <span class="tabular-nums opacity-60">01</span>
            <div zdListColGrow>
              <div>Moonlit Drive</div>
              <div class="text-xs opacity-60">Avery Chen</div>
            </div>
            <p zdListColWrap class="text-xs">Saved for offline listening.</p>
            <button class="btn btn-ghost btn-square" type="button" aria-label="Play Moonlit Drive">
              ▶
            </button>
          </li>
        </ul>
      </section>

      <section aria-labelledby="table-heading" class="grid gap-3" data-testid="table-contract">
        <h2 id="table-heading" class="text-xl font-semibold">Native Table behavior</h2>
        <div class="overflow-x-auto">
          <table zdTable size="sm" zebra pinRows class="bg-base-100" data-testid="table-example">
            <caption class="text-left">
              Monthly deployments
            </caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Count</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">September</th>
                <td>12</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section
        aria-labelledby="text-rotate-heading"
        class="grid gap-3"
        data-testid="text-rotate-contract"
      >
        <h2 id="text-rotate-heading" class="text-xl font-semibold">Native Text Rotate behavior</h2>
        <span zdTextRotate data-testid="text-rotate-example"
          ><span><span>Design</span><span>Develop</span><span>Deploy</span></span></span
        >
      </section>

      <section aria-labelledby="stack-heading" class="grid gap-3" data-testid="stack-contract">
        <h2 id="stack-heading" class="text-xl font-semibold">Native Stack behavior</h2>
        <section
          zdStack
          verticalAlignment="top"
          horizontalAlignment="end"
          aria-label="Stacked release cards"
          class="h-28 w-44"
          data-testid="stack-example"
        >
          <article class="rounded-box bg-primary p-4 text-primary-content">First release</article>
          <article class="rounded-box bg-secondary p-4 text-secondary-content">
            Second release
          </article>
        </section>
      </section>

      <section aria-labelledby="footer-heading" class="grid gap-3" data-testid="footer-contract">
        <h2 id="footer-heading" class="text-xl font-semibold">Native Footer behavior</h2>
        <footer
          zdFooter
          direction="horizontal"
          center
          aria-label="Fixture footer"
          data-testid="footer-example"
        >
          <nav aria-label="Fixture company links">
            <h3 zdFooterTitle>Company</h3>
            <a href="#footer-about">About</a>
          </nav>
        </footer>
      </section>

      <section aria-labelledby="hero-heading" class="grid gap-3" data-testid="hero-contract">
        <h2 id="hero-heading" class="text-xl font-semibold">Native Hero behavior</h2>
        <section
          zdHero
          aria-labelledby="hero-example-title"
          class="min-h-40 bg-base-200"
          data-testid="hero-example"
        >
          <div zdHeroOverlay class="bg-neutral/40"></div>
          <div zdHeroContent class="text-center">
            <div>
              <h3 id="hero-example-title">Launch</h3>
              <p>Consumer-owned hero content.</p>
            </div>
          </div>
        </section>
      </section>

      <section
        aria-labelledby="indicator-heading"
        class="grid gap-3"
        data-testid="indicator-contract"
      >
        <h2 id="indicator-heading" class="text-xl font-semibold">Native Indicator behavior</h2>
        <div zdIndicator aria-label="Inbox with unread messages" data-testid="indicator-example">
          <span
            zdIndicatorItem
            horizontalPlacement="end"
            verticalPlacement="top"
            class="badge badge-primary"
          >
            3
          </span>
          <button type="button" class="btn" aria-label="Inbox">Inbox</button>
        </div>
      </section>

      <section aria-labelledby="join-heading" class="grid gap-3" data-testid="join-contract">
        <h2 id="join-heading" class="text-xl font-semibold">Native Join behavior</h2>
        <nav
          zdJoin
          direction="vertical"
          aria-label="Fixture page navigation"
          data-testid="join-example"
        >
          <button zdJoinItem type="button" class="btn">Previous</button>
          <button zdJoinItem type="button" class="btn">Next</button>
        </nav>
      </section>
      <section aria-labelledby="mask-heading" class="grid gap-3" data-testid="mask-contract">
        <h2 id="mask-heading" class="text-xl font-semibold">Native Mask behavior</h2>
        <img
          zdMask
          shape="circle"
          alt="Avery Chen"
          class="size-20 bg-primary"
          data-testid="mask-example"
        />
      </section>

      <section aria-labelledby="stat-heading" class="grid gap-3" data-testid="stat-contract">
        <h2 id="stat-heading" class="text-xl font-semibold">Native Stat behavior</h2>
        <section
          zdStats
          orientation="vertical"
          aria-label="Account summary"
          data-testid="stat-example"
        >
          <article zdStat>
            <p zdStatTitle>Downloads</p>
            <p zdStatValue>31K</p>
            <p zdStatDesc>Updated today</p>
          </article>
        </section>
      </section>

      <section
        aria-labelledby="checkbox-heading"
        class="grid gap-3"
        data-testid="checkbox-contract"
      >
        <h2 id="checkbox-heading" class="text-xl font-semibold">Native Checkbox behavior</h2>
        <label class="flex items-center gap-3" for="checkbox-example">
          <input
            id="checkbox-example"
            type="checkbox"
            zdCheckbox
            color="primary"
            size="lg"
            name="updates"
            checked
            data-testid="checkbox-example"
          />
          Receive product updates
        </label>
      </section>

      <section aria-labelledby="radio-heading" class="grid gap-3" data-testid="radio-contract">
        <h2 id="radio-heading" class="text-xl font-semibold">Native Radio behavior</h2>
        <fieldset class="grid gap-2">
          <legend>Plan</legend>
          <label class="flex items-center gap-3" for="radio-starter">
            <input
              id="radio-starter"
              type="radio"
              zdRadio
              color="primary"
              size="lg"
              name="radio-contract-plan"
              value="starter"
              checked
              data-testid="radio-starter"
            />
            Starter
          </label>
          <label class="flex items-center gap-3" for="radio-pro">
            <input
              id="radio-pro"
              type="radio"
              zdRadio
              color="primary"
              size="lg"
              name="radio-contract-plan"
              value="pro"
              data-testid="radio-pro"
            />
            Pro
          </label>
        </fieldset>
      </section>

      <section aria-labelledby="filter-heading" class="grid gap-3" data-testid="filter-contract">
        <h2 id="filter-heading" class="text-xl font-semibold">Native Filter behavior</h2>
        <form zdFilter data-testid="filter-example">
          <input
            type="radio"
            zdFilterItem
            zdFilterReset
            name="filter-contract-status"
            value="all"
            checked
            aria-label="All statuses"
            data-testid="filter-all"
          />
          <input
            type="radio"
            zdFilterItem
            color="primary"
            name="filter-contract-status"
            value="open"
            aria-label="Open statuses"
            data-testid="filter-open"
          />
          <input
            type="reset"
            zdFilterItem
            variant="ghost"
            value="Reset"
            data-testid="filter-reset"
          />
        </form>
      </section>

      <section
        aria-labelledby="file-input-heading"
        class="grid gap-3"
        data-testid="file-input-contract"
      >
        <h2 id="file-input-heading" class="text-xl font-semibold">Native File Input behavior</h2>
        <label class="grid gap-2" for="file-input-example">
          Profile images
          <input
            id="file-input-example"
            type="file"
            zdFileInput
            color="primary"
            size="lg"
            accept="image/png,image/jpeg"
            multiple
            data-testid="file-input-example"
          />
        </label>
      </section>

      <section
        aria-labelledby="browser-mockup-heading"
        class="grid gap-3"
        data-testid="browser-mockup-contract"
      >
        <h2 id="browser-mockup-heading" class="text-xl font-semibold">
          Native Browser Mockup behavior
        </h2>
        <section zdBrowserMockup aria-label="Example browser" data-testid="browser-mockup-example">
          <div zdBrowserMockupToolbar class="input">example.test</div>
          <div class="bg-base-200 p-4">Consumer-owned preview content.</div>
        </section>
      </section>

      <section
        aria-labelledby="code-mockup-heading"
        class="grid gap-3"
        data-testid="code-mockup-contract"
      >
        <h2 id="code-mockup-heading" class="text-xl font-semibold">Native Code Mockup behavior</h2>
        <section zdCodeMockup aria-label="Install command" data-testid="code-mockup-example">
          <pre data-prefix="$"><code>npm install @pranxy/zordon-ui</code></pre>
        </section>
      </section>

      <section
        aria-labelledby="timeline-heading"
        class="grid gap-3"
        data-testid="timeline-contract"
      >
        <h2 id="timeline-heading" class="text-xl font-semibold">Native Timeline behavior</h2>
        <ol
          zdTimeline
          orientation="vertical"
          compact
          aria-label="Release history"
          data-testid="timeline-example"
        >
          <li>
            <div zdTimelineStart>2026</div>
            <div zdTimelineMiddle aria-hidden="true">●</div>
            <div zdTimelineEnd zdTimelineBox>Release</div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="avatar-heading" class="grid gap-3" data-testid="avatar-contract">
        <h2 id="avatar-heading" class="text-xl font-semibold">Native Avatar behavior</h2>
        <div zdAvatarGroup class="avatar-group" data-testid="avatar-group">
          <div zdAvatar presence="online" data-testid="avatar-online">
            <div class="w-16 rounded-full">
              <img
                alt="Avery Chen"
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23818cf8'/%3E%3Ccircle cx='32' cy='25' r='14' fill='%23fde68a'/%3E%3Cpath d='M8 64c4-18 16-27 24-27s20 9 24 27' fill='%23312e81'/%3E%3C/svg%3E"
              />
            </div>
          </div>
          <div zdAvatar placeholder presence="offline" data-testid="avatar-placeholder">
            <div class="w-16 rounded-full bg-neutral text-neutral-content"><span>AC</span></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="badge-heading" class="grid gap-3" data-testid="badge-contract">
        <h2 id="badge-heading" class="text-xl font-semibold">Native Badge behavior</h2>
        <span
          zdBadge
          color="success"
          size="xl"
          variant="soft"
          class="text-base-content"
          role="status"
          data-testid="badge-status"
        >
          Deployment complete
        </span>
        <button
          zdBadge
          color="primary"
          size="xs"
          variant="outline"
          type="button"
          disabled
          data-testid="badge-action"
        >
          Remove filter
        </button>
        <span
          zdBadge
          color="error"
          size="sm"
          variant="dash"
          class="text-base-content"
          data-testid="badge-dash"
        >
          <svg aria-hidden="true" class="size-[1em]" viewBox="0 0 16 16">
            <path d="M8 1 1 15h14L8 1Z" />
          </svg>
          Attention
        </span>
        <p class="flex items-center gap-2">
          <span zdBadge color="error" size="xs" aria-hidden="true" data-testid="badge-dot"></span>
          <span>Payment failed</span>
          <span zdBadge color="neutral" variant="ghost" data-testid="badge-ghost">Retrying</span>
        </p>
      </section>

      <section aria-labelledby="card-heading" class="grid gap-3" data-testid="card-contract">
        <h2 id="card-heading" class="text-xl font-semibold">Native Card behavior</h2>
        <article
          zdCard
          size="xl"
          variant="border"
          class="max-w-md bg-base-100 shadow-sm"
          data-testid="card-article"
        >
          <figure>
            <img
              alt="Purple geometric launch illustration"
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 240'%3E%3Crect width='640' height='240' fill='%234f46e5'/%3E%3Cpath d='M0 190 160 70l96 82 128-112 256 150v50H0Z' fill='%23818cf8'/%3E%3Ccircle cx='510' cy='65' r='34' fill='%23fde68a'/%3E%3C/svg%3E"
            />
          </figure>
          <div zdCardBody>
            <h3 zdCardTitle>Launch report</h3>
            <p>Every system is ready for the next window.</p>
            <div zdCardActions class="justify-end">
              <button class="btn btn-primary" type="button">View report</button>
            </div>
          </div>
        </article>
        <label
          zdCard
          size="xs"
          variant="dash"
          side
          class="max-w-md bg-base-100"
          data-testid="card-selectable"
        >
          <input class="radio radio-primary" name="fixture-plan" type="radio" value="standard" />
          <figure>
            <img
              alt="Blue chart illustration"
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%230891b2'/%3E%3Cpath d='M20 96V70h24v26zm38 0V42h24v54zm38 0V24h24v72z' fill='%23cffafe'/%3E%3C/svg%3E"
            />
          </figure>
          <div zdCardBody>
            <h3 zdCardTitle>Standard plan</h3>
            <p>Consumer-owned radio selection.</p>
          </div>
        </label>
        <article
          zdCard
          imageFull
          class="max-w-md bg-base-100 shadow-sm"
          data-testid="card-image-full"
        >
          <figure>
            <img
              alt="Night forest landscape"
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='600' viewBox='0 0 640 240'%3E%3Crect width='640' height='240' fill='%231e293b'/%3E%3Cpath d='M0 210 130 80l85 130L330 52l125 158 90-100 95 100v30H0Z' fill='%23166534'/%3E%3Ccircle cx='500' cy='56' r='30' fill='%23bae6fd'/%3E%3C/svg%3E"
            />
          </figure>
          <div zdCardBody>
            <h3 zdCardTitle>Trail conditions</h3>
            <p>Open with light morning fog.</p>
          </div>
        </article>
      </section>

      <section
        aria-labelledby="carousel-heading"
        class="grid gap-3"
        data-testid="carousel-contract"
      >
        <h2 id="carousel-heading" class="text-xl font-semibold">Native Carousel behavior</h2>
        <ol
          zdCarousel
          align="center"
          aria-label="Featured articles"
          class="w-80 rounded-box bg-base-200 p-2"
          data-testid="carousel-horizontal"
          tabindex="0"
        >
          <li zdCarouselItem class="w-64 rounded-box border bg-base-100 p-4 text-base-content">
            Architecture report
          </li>
          <li zdCarouselItem class="w-64 rounded-box border bg-base-100 p-4 text-base-content">
            Release notes
          </li>
        </ol>
        <ol
          zdCarousel
          align="end"
          orientation="vertical"
          aria-label="Deployment checklist"
          class="h-44 w-80 rounded-box bg-base-200 p-2"
          data-testid="carousel-vertical"
          tabindex="0"
        >
          <li zdCarouselItem class="h-20 rounded-box border bg-base-100 p-4 text-base-content">
            Validate the deployment
          </li>
          <li zdCarouselItem class="h-20 rounded-box border bg-base-100 p-4 text-base-content">
            Notify the team
          </li>
        </ol>
      </section>

      <section
        aria-labelledby="collapse-heading"
        class="grid gap-3"
        data-testid="collapse-contract"
      >
        <h2 id="collapse-heading" class="text-xl font-semibold">Native Collapse behavior</h2>
        <details
          zdCollapse
          indicator="arrow"
          class="rounded-box border bg-base-100"
          data-testid="collapse-details"
        >
          <summary zdCollapseTitle>Release notes</summary>
          <div zdCollapseContent>Native details owns the disclosure state.</div>
        </details>
        <div
          zdCollapse
          indicator="plus"
          forcedState="close"
          class="rounded-box border bg-base-100"
          data-testid="collapse-checkbox"
        >
          <input id="fixture-collapse-toggle" type="checkbox" />
          <label zdCollapseTitle for="fixture-collapse-toggle">Optional updates</label>
          <div zdCollapseContent>Consumer checkbox owns the disclosure state.</div>
        </div>
      </section>

      <section aria-labelledby="kbd-heading" class="grid gap-3" data-testid="kbd-contract">
        <h2 id="kbd-heading" class="text-xl font-semibold">Native Kbd behavior</h2>
        <p>Press <kbd zdKbd size="xs" data-testid="kbd-inline">F</kbd> to search.</p>
        <p aria-label="Control plus Shift plus Delete" data-testid="kbd-combination">
          <kbd zdKbd aria-hidden="true">Ctrl</kbd> +
          <kbd zdKbd size="xl" aria-hidden="true" data-testid="kbd-xl">Shift</kbd> +
          <kbd zdKbd aria-hidden="true">Del</kbd>
        </p>
      </section>
      <section aria-labelledby="status-heading" class="grid gap-3" data-testid="status-contract">
        <h2 id="status-heading" class="text-xl font-semibold">Native Status behavior</h2>
        <p class="flex items-center gap-2">
          <span
            zdStatus
            color="success"
            size="xl"
            role="img"
            aria-label="Service online"
            data-testid="status-online"
          ></span>
          Service online
        </p>
      </section>

      <section
        aria-labelledby="countdown-heading"
        class="grid gap-3"
        data-testid="countdown-contract"
      >
        <h2 id="countdown-heading" class="text-xl font-semibold">Native Countdown behavior</h2>
        <span
          zdCountdown
          aria-label="59 seconds remaining"
          data-testid="countdown-remaining"
          role="img"
          ><span aria-hidden="true" style="--value: 59">59</span></span
        >
      </section>

      <section aria-labelledby="diff-heading" class="grid gap-3" data-testid="diff-contract">
        <h2 id="diff-heading" class="text-xl font-semibold">Native Diff behavior</h2>
        <figure zdDiff class="aspect-video w-full max-w-sm" data-testid="diff-example" tabindex="0">
          <div zdDiffItem1 data-testid="diff-before" tabindex="0">
            <div class="grid h-full place-content-center bg-primary text-primary-content">
              Before
            </div>
          </div>
          <div zdDiffItem2 data-testid="diff-after">
            <div class="grid h-full place-content-center bg-base-200">After</div>
          </div>
          <div zdDiffResizer data-testid="diff-resizer"></div>
        </figure>
      </section>

      <section aria-labelledby="chat-heading" class="grid gap-3" data-testid="chat-contract">
        <h2 id="chat-heading" class="text-xl font-semibold">Native Chat Bubble behavior</h2>
        <ol aria-label="Fixture conversation" class="grid gap-2">
          <li zdChat placement="start" data-testid="chat-start">
            <div zdChatImage zdAvatar>
              <div class="w-10 rounded-full">
                <img
                  alt="Ava Chen"
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23818cf8'/%3E%3Ccircle cx='20' cy='15' r='9' fill='%23fde68a'/%3E%3C/svg%3E"
                />
              </div>
            </div>
            <div zdChatHeader>Ava Chen <time datetime="2026-09-01T10:45">10:45</time></div>
            <div zdChatBubble color="primary" class="text-white">
              The deployment is ready for review.
            </div>
            <div zdChatFooter>Delivered</div>
          </li>
          <li zdChat placement="end" data-testid="chat-end">
            <div zdChatBubble color="success">Great, I’ll review it now.</div>
            <div zdChatFooter><time datetime="2026-09-01T10:46">10:46</time> · Seen</div>
          </li>
          <li zdChat placement="end" data-testid="chat-error">
            <div zdChatBubble color="error">The attachment could not be delivered.</div>
            <div zdChatFooter>Not delivered — retry available</div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="aura-heading" class="grid gap-3" data-testid="aura-contract">
        <h2 id="aura-heading" class="text-xl font-semibold">Native Aura behavior</h2>
        <div zdAura class="text-primary" size="lg" variant="rainbow" data-testid="aura-rainbow">
          <button class="btn btn-primary" type="button">Start free trial</button>
        </div>
        <div zdAura class="text-secondary" size="xs" variant="glow" data-testid="aura-glow">
          <div class="rounded-box bg-base-100 p-4">Decorative static glow under reduced motion</div>
        </div>
      </section>

      <section aria-labelledby="overlay-heading" class="grid gap-3">
        <h2 id="overlay-heading" class="text-xl font-semibold">Overlay behavior</h2>
        <button #dialogTrigger class="btn btn-primary w-fit" type="button" (click)="openDialog()">
          Open test dialog
        </button>

        <dialog
          #dialog
          class="modal"
          aria-labelledby="test-dialog-title"
          (cancel)="handleDialogCancel($event)"
          (close)="restoreDialogFocus()"
        >
          <div class="modal-box">
            <h2 id="test-dialog-title" class="text-xl font-semibold">Test dialog</h2>
            <p>Used to verify Escape handling and focus restoration.</p>
            <div class="modal-action">
              <button
                class="btn"
                data-testid="block-dialog-cancel"
                type="button"
                (click)="blockNextDialogCancel.set(true)"
              >
                Block next Escape
              </button>
              <button autofocus class="btn" type="button" (click)="closeDialog()">
                Close test dialog
              </button>
            </div>
          </div>
        </dialog>
      </section>

      <section aria-labelledby="dismissal-heading" class="grid gap-3">
        <h2 id="dismissal-heading" class="text-xl font-semibold">Dismissal dispatch</h2>
        <div class="flex gap-2">
          <button
            cdkOverlayOrigin
            #dismissalOrigin="cdkOverlayOrigin"
            class="btn btn-accent"
            type="button"
            (click)="dismissalOpen.set(true)"
          >
            Open dismissal fixture
          </button>
          <button class="btn" type="button" (click)="outsideActions.update(count => count + 1)">
            Outside action
          </button>
        </div>
        <output data-testid="outside-action-count">{{ outsideActions() }}</output>
        <output data-testid="outside-dismissal-count">{{ outsideDismissals() }}</output>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayDisableClose]="true"
          [cdkConnectedOverlayOpen]="dismissalOpen()"
          [cdkConnectedOverlayOrigin]="dismissalOrigin"
          (overlayKeydown)="handleOverlayKeydown($event)"
          (overlayOutsideClick)="handleOverlayOutside()"
        >
          <div class="rounded-box border bg-base-100 p-4 shadow" data-testid="dismissal-overlay">
            <button class="btn" data-testid="dismissal-inside" type="button">Inside action</button>
            <input
              class="input"
              data-testid="dismissal-veto"
              value="Inner widget owns Escape"
              (keydown.escape)="$event.preventDefault()"
            />
          </div>
        </ng-template>
      </section>

      <section
        #positionedDir="dir"
        data-theme="cupcake"
        aria-labelledby="positioning-heading"
        class="grid gap-3"
        [dir]="positionedDirection()"
      >
        <h2 id="positioning-heading" class="text-xl font-semibold">Private overlay foundation</h2>
        <button
          #positionedOrigin
          class="btn btn-info fixed bottom-1 left-8 z-10"
          data-testid="positioned-overlay-origin"
          style="position: fixed; bottom: 0.25rem; left: 2rem; z-index: 10"
          type="button"
          (click)="openPositionedOverlay()"
        >
          Open positioned overlay
        </button>
        <output data-testid="positioned-close-reason">{{ positionedCloseReason() }}</output>
        <button
          #positionedDirectionToggle
          class="btn w-fit"
          data-testid="toggle-positioned-direction"
          type="button"
          (click)="togglePositionedDirection()"
        >
          Toggle positioned direction
        </button>
      </section>

      <section aria-labelledby="scroll-lock-heading" class="grid gap-3">
        <h2 id="scroll-lock-heading" class="text-xl font-semibold">Body scroll lock</h2>
        <div class="flex gap-2">
          <button
            class="btn"
            data-testid="open-scroll-lock-first"
            type="button"
            (click)="openScrollLock()"
          >
            Open first blocker
          </button>
          <button
            class="btn"
            data-testid="open-scroll-lock-second"
            type="button"
            (click)="openScrollLock()"
          >
            Open second blocker
          </button>
          <button
            class="btn"
            data-testid="close-scroll-lock-first"
            type="button"
            (click)="closeScrollLock(0)"
          >
            Close first blocker
          </button>
          <button
            class="btn"
            data-testid="close-scroll-lock-last"
            type="button"
            (click)="closeLastScrollLock()"
          >
            Close last blocker
          </button>
        </div>
        <div class="fixed right-2 top-2" data-testid="scroll-lock-fixed-reference">Fixed</div>
        <div class="mx-auto w-48" data-testid="scroll-lock-centered-reference">Centered</div>
      </section>

      <section aria-labelledby="focus-trap-heading" class="grid gap-3">
        <h2 id="focus-trap-heading" class="text-xl font-semibold">CDK focus management</h2>
        <button
          #focusTrapTrigger
          class="btn btn-secondary w-fit"
          type="button"
          (click)="openFocusRegion()"
        >
          Open focus region
        </button>

        @if (focusTrapOpen()) {
          <div
            cdkTrapFocus
            cdkTrapFocusAutoCapture
            class="flex gap-2 rounded-box border p-4"
            data-testid="focus-trap-region"
          >
            <button class="btn" data-testid="focus-trap-first" type="button">First action</button>
            <button
              cdkFocusInitial
              cdkMonitorElementFocus
              class="btn"
              data-testid="focus-trap-initial"
              type="button"
            >
              Preferred action
            </button>
            <button
              class="btn"
              data-testid="focus-trap-add"
              type="button"
              (click)="extraFocusTarget.set(true)"
            >
              Add dynamic action
            </button>
            @if (extraFocusTarget()) {
              <button
                class="btn"
                data-testid="focus-trap-dynamic"
                type="button"
                [disabled]="extraFocusDisabled()"
              >
                Dynamic action
              </button>
            }
            <button
              class="btn"
              data-testid="focus-trap-disable"
              type="button"
              (click)="extraFocusDisabled.set(true)"
            >
              Disable dynamic action
            </button>
            <button
              class="btn"
              data-testid="focus-trap-close"
              type="button"
              (click)="focusTrapOpen.set(false)"
            >
              Close focus region
            </button>
          </div>
        }
      </section>

      <section aria-labelledby="form-heading" class="grid gap-3">
        <h2 id="form-heading" class="text-xl font-semibold">Form behavior</h2>
        <form class="grid gap-3" (submit)="submitForm($event)">
          <label class="label" for="browser-test-name">Test name</label>
          <input class="input" id="browser-test-name" name="name" required type="text" />
          <button class="btn btn-primary w-fit" type="submit">Submit test form</button>
        </form>
        <output data-testid="submitted-name">{{ submittedName() }}</output>
      </section>

      <div data-testid="async-action-contract">
        <button
          data-testid="remove-async-action-probe"
          type="button"
          (click)="asyncProbeVisible.set(false)"
        >
          Remove async action probe
        </button>
        <button
          data-testid="restore-async-action-probe"
          type="button"
          (click)="asyncProbeVisible.set(true)"
        >
          Restore async action probe
        </button>
        <output data-testid="async-action-cleanup-aborts"
          >Cleanup aborts: {{ asyncCleanupAborts() }}</output
        >
        @if (asyncProbeVisible()) {
          <docs-async-action-probe (cleanup)="asyncCleanupAborts.set($event)" />
        }
      </div>

      <section aria-labelledby="motion-heading" class="grid gap-3" data-testid="motion-contract">
        <h2 id="motion-heading" class="text-xl font-semibold">Reduced motion</h2>
        <button
          class="w-fit rounded border px-3 py-2"
          type="button"
          [attr.aria-pressed]="motionProbeActive()"
          (click)="motionProbeActive.update(active => !active)"
        >
          Toggle motion probe
        </button>
        <div
          class="zd-motion-probe rounded-box border p-4"
          data-testid="motion-probe"
          [attr.data-active]="motionProbeActive()"
        >
          Motion is {{ motionProbeActive() ? 'active' : 'inactive' }}
        </div>
      </section>

      <section hidden data-testid="theme-contract" zdTheme="corporate">
        <div data-testid="nested-theme" [zdTheme]="nestedTheme()"></div>
        <docs-theme-host-fixture data-testid="component-theme" zdTheme="zordon-visual" />
        <button data-testid="clear-nested-theme" type="button" (click)="nestedTheme.set(null)">
          Clear nested theme
        </button>
      </section>

      <div hidden>
        <div data-testid="system-theme" [zdTheme]="systemTheme()"></div>
        <button data-testid="set-system-light" type="button" (click)="systemTheme.set('light')">
          Set system scope to light
        </button>
        <button data-testid="clear-system-theme" type="button" (click)="systemTheme.set(null)">
          Clear system scope
        </button>
      </div>
    </article>
  `,
})
export default class BrowserTestFixtureComponent implements OnDestroy {
  private readonly overlayCoordinator = inject(ZdOverlayCoordinator);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly dialogTrigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('dialogTrigger');
  private readonly positionedOrigin =
    viewChild.required<ElementRef<HTMLButtonElement>>('positionedOrigin');
  private readonly positionedDir = viewChild.required<Dir>('positionedDir');
  private readonly positionedDirectionToggle = viewChild.required<ElementRef<HTMLButtonElement>>(
    'positionedDirectionToggle',
  );
  private positionedOverlay: ZdOverlayHandle | null = null;
  private readonly scrollLocks: ZdOverlayHandle[] = [];

  protected readonly submittedName = signal('');
  protected readonly blockNextDialogCancel = signal(false);
  protected readonly dismissalOpen = signal(false);
  protected readonly outsideActions = signal(0);
  protected readonly outsideDismissals = signal(0);
  protected readonly positionedCloseReason = signal('');
  protected readonly positionedDirection = signal<Direction>('ltr');
  protected readonly focusTrapOpen = signal(false);
  protected readonly extraFocusTarget = signal(false);
  protected readonly extraFocusDisabled = signal(false);
  protected readonly nestedTheme = signal<string | null>('cupcake');
  protected readonly systemTheme = signal<string | null>(null);
  protected readonly motionProbeActive = signal(false);
  protected readonly asyncProbeVisible = signal(true);
  protected readonly asyncCleanupAborts = signal(0);
  protected readonly buttonPressed = signal(false);
  protected readonly buttonLoading = signal(false);
  protected readonly buttonLoadingClicks = signal(0);
  protected readonly buttonLinkDisabled = signal(true);
  protected readonly buttonLinkClicks = signal(0);
  protected readonly buttonSubmits = signal(0);
  protected readonly linkDisabled = signal(true);
  protected readonly linkClicks = signal(0);

  protected openDialog(): void {
    this.blockNextDialogCancel.set(false);
    this.dialog().nativeElement.showModal();
  }

  protected handleDialogCancel(event: Event): void {
    if (this.blockNextDialogCancel()) {
      event.preventDefault();
      this.blockNextDialogCancel.set(false);
    }
  }

  protected handleOverlayKeydown(event: KeyboardEvent): void {
    if (
      event.key !== 'Escape' ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat
    ) {
      return;
    }

    event.preventDefault();
    this.dismissalOpen.set(false);
  }

  protected handleOverlayOutside(): void {
    this.outsideDismissals.update(count => count + 1);
    this.dismissalOpen.set(false);
  }

  protected openPositionedOverlay(): void {
    this.positionedOverlay?.destroy();
    this.positionedCloseReason.set('');
    const origin = this.positionedOrigin().nativeElement;
    let handle: ZdOverlayHandle | null = null;
    handle = this.overlayCoordinator.open({
      content: {
        component: PositionedOverlayPanelComponent,
        kind: 'component',
        viewContainerRef: this.viewContainerRef,
      },
      hasBackdrop: true,
      directionality: this.positionedDir(),
      onCloseRequest: reason => {
        this.positionedCloseReason.set(reason);
        handle?.finalizeClose();
        if (this.positionedOverlay === handle) this.positionedOverlay = null;
      },
      origin,
      safeElements: [this.positionedDirectionToggle().nativeElement],
      placement: {
        kind: 'connected',
        origin,
        positions: [
          {
            originX: 'start',
            originY: 'bottom',
            overlayX: 'start',
            overlayY: 'top',
            panelClass: 'zd-test-below',
          },
          {
            originX: 'start',
            originY: 'top',
            overlayX: 'start',
            overlayY: 'bottom',
            panelClass: 'zd-test-above',
          },
        ],
        viewportMargin: 8,
      },
    });
    this.positionedOverlay = handle;
  }

  protected togglePositionedDirection(): void {
    this.positionedDirection.update(direction => (direction === 'ltr' ? 'rtl' : 'ltr'));
  }

  protected openScrollLock(): void {
    const handle = this.overlayCoordinator.open({
      content: {
        component: ScrollLockPanelComponent,
        kind: 'component',
        viewContainerRef: this.viewContainerRef,
      },
      onCloseRequest: () => {},
      placement: { kind: 'global' },
      scrollPolicy: 'block',
    });
    if (handle) this.scrollLocks.push(handle);
  }

  protected closeScrollLock(index: number): void {
    const [handle] = this.scrollLocks.splice(index, 1);
    handle?.finalizeClose();
  }

  protected closeLastScrollLock(): void {
    this.closeScrollLock(this.scrollLocks.length - 1);
  }

  protected openFocusRegion(): void {
    this.extraFocusTarget.set(false);
    this.extraFocusDisabled.set(false);
    this.focusTrapOpen.set(true);
  }

  protected closeDialog(): void {
    this.dialog().nativeElement.close();
  }

  protected restoreDialogFocus(): void {
    this.dialogTrigger().nativeElement.focus();
  }

  protected submitForm(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    this.submittedName.set(String(new FormData(form).get('name') ?? ''));
  }

  protected submitButtonForm(event: SubmitEvent): void {
    event.preventDefault();
    this.buttonSubmits.update(submits => submits + 1);
  }

  protected toggleLink(): void {
    this.linkDisabled.update(disabled => !disabled);
  }

  ngOnDestroy(): void {
    this.positionedOverlay?.destroy();
    for (const handle of this.scrollLocks.splice(0)) handle.destroy();
  }
}
