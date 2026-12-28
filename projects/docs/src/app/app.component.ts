import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import {
  breadcrumbItems,
  hasSideNavigation,
  pagerLinks,
  primaryNavItems,
  sideNavigation,
} from './navigation';
import { findSitePage, notFoundPage } from './site-catalog';
import { DocsMetadataService } from './site-metadata.service';
import { pageScrolling } from './ui/services/page-scrolling';
import { DocsBrandComponent } from './ui/shell/brand.component';
import { DocsBreadcrumbsComponent } from './ui/shell/breadcrumbs.component';
import { DocsFooterComponent } from './ui/shell/footer.component';
import { DocsLayoutComponent, type DocsLayoutVariant } from './ui/shell/layout.component';
import { DocsNavDrawerComponent } from './ui/shell/nav-drawer.component';
import { DocsPagerComponent } from './ui/shell/pager.component';
import { DocsPrimaryNavComponent } from './ui/shell/primary-nav.component';
import { DocsSearchButtonComponent } from './ui/shell/search-button.component';
import { DocsSearchDialogComponent } from './ui/shell/search-dialog.component';
import { DocsSideNavComponent } from './ui/shell/side-nav.component';
import { DocsThemeToggleComponent } from './ui/shell/theme-toggle.component';
import { DocsTocComponent } from './ui/shell/toc.component';

/**
 * Site shell. Composition only: every region is a `docs-*` component and every list it shows is
 * derived from the page and component catalogues (see navigation.ts).
 */
@Component({
  selector: 'docs-root',
  imports: [
    DocsBrandComponent,
    DocsBreadcrumbsComponent,
    DocsFooterComponent,
    DocsLayoutComponent,
    DocsNavDrawerComponent,
    DocsPagerComponent,
    DocsPrimaryNavComponent,
    DocsSearchButtonComponent,
    DocsSearchDialogComponent,
    DocsSideNavComponent,
    DocsThemeToggleComponent,
    DocsTocComponent,
    RouterOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main-content">Skip to content</a>

    <header class="site-header">
      <div class="bar" [class.landing]="layout() === 'landing'">
        <button
          type="button"
          class="docs-icon-button menu"
          aria-label="Open menu"
          aria-haspopup="dialog"
          [attr.aria-expanded]="menuOpen()"
          (click)="menuOpen.set(true)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <docs-brand />
        <docs-primary-nav [items]="primaryNav" />
        <docs-search-button (searchRequested)="openSearch($event)" />
        <docs-theme-toggle />
        <a
          class="docs-icon-button repository"
          href="https://github.com/pranxy/zordon-ui"
          aria-label="Source code on GitHub"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
          </svg>
        </a>
      </div>
    </header>

    <docs-layout [variant]="layout()" [hasToc]="hasToc()">
      @if (layout() === 'docs') {
        <docs-side-nav docsLayoutSidebar [groups]="sideNav()" />
      }

      <main id="main-content" tabindex="-1">
        @if (layout() !== 'landing') {
          <docs-breadcrumbs [items]="breadcrumbs()" />
        }
        <router-outlet />
        @if (layout() === 'docs') {
          <docs-pager
            [previous]="pager().previous"
            [next]="pager().next"
            [editUrl]="currentPage().sourceUrl"
          />
        }
      </main>

      @if (hasToc()) {
        <docs-toc
          docsLayoutToc
          [items]="currentPage().tableOfContents ?? []"
          [pagePath]="currentPage().path"
        />
      }
    </docs-layout>

    @if (layout() === 'landing') {
      <docs-footer />
    }
    @defer (on idle; when searchRequested()) {
      <docs-search-dialog #search />
    }
    @defer (on idle; when menuOpen()) {
      <docs-nav-drawer [groups]="sideNav()" [(open)]="menuOpen" />
    }
  `,
  styles: `
    :host {
      display: grid;
      /* Let the column shrink below its content so wide code never widens the page. */
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto 1fr auto;
      min-block-size: 100vh;
    }

    .site-header {
      position: sticky;
      inset-block-start: 0;
      z-index: 10;
      border-block-end: 1px solid var(--docs-border);
      background: var(--docs-surface);
    }

    .bar {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      inline-size: min(100%, var(--docs-container));
      margin-inline: auto;
      padding: 0.75rem var(--docs-gutter);
    }

    .bar.landing {
      inline-size: min(100%, calc(var(--docs-container-landing) + 2 * var(--docs-gutter)));
    }

    docs-primary-nav {
      margin-inline-start: 0.75rem;
    }

    docs-search-button {
      margin-inline-start: auto;
    }

    .menu {
      display: none;
    }

    main {
      min-inline-size: 0;
    }

    main:focus {
      outline: none;
    }

    .skip-link {
      position: fixed;
      inset-block-start: 0.5rem;
      inset-inline-start: 0.5rem;
      z-index: 100;
      padding: 0.75rem 1rem;
      border-radius: var(--docs-radius-md);
      background: var(--docs-text);
      color: var(--docs-surface);
      font-weight: var(--docs-weight-semibold);
      transform: translateY(-150%);
    }

    .skip-link:focus {
      transform: translateY(0);
    }

    @media (max-width: 47.5rem) {
      .bar {
        gap: 0.5rem;
      }

      .menu {
        display: grid;
      }

      /* The menu needs JavaScript; docs-layout shows the navigation inline without it. */
      @media (scripting: none) {
        .menu {
          display: none;
        }
      }
    }

    @media (max-width: 26rem) {
      .repository {
        display: none;
      }
    }
  `,
  host: { '(document:keydown)': 'onDocumentKeydown($event)' },
})
export class DocsAppComponent {
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly metadata = inject(DocsMetadataService);
  private readonly router = inject(Router);
  private enhanced = false;
  private readonly routePath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => normalizeRoutePath(event.urlAfterRedirects)),
    ),
    { initialValue: normalizeRoutePath(this.router.url) },
  );

  /** Loaded after the page is idle; it is never needed for server rendering. */
  private readonly search = viewChild<DocsSearchDialogComponent>('search');
  /** Set by a search request that arrives before the dialog has loaded; loads it at once. */
  protected readonly searchRequested = signal(false);
  private pendingSearchInvoker: EventTarget | null | undefined;
  protected readonly primaryNav = primaryNavItems();
  protected readonly menuOpen = signal(false);
  protected readonly currentPage = computed(() => findSitePage(this.routePath()) ?? notFoundPage);
  protected readonly layout = computed<DocsLayoutVariant>(() => {
    const page = this.currentPage();
    if (page.path === '/') return 'landing';
    return hasSideNavigation(page) ? 'docs' : 'plain';
  });
  protected readonly breadcrumbs = computed(() => breadcrumbItems(this.currentPage()));
  protected readonly sideNav = computed(() => sideNavigation(this.currentPage()));
  protected readonly pager = computed(() => pagerLinks(this.currentPage()));
  protected readonly hasToc = computed(() => (this.currentPage().tableOfContents?.length ?? 0) > 0);

  constructor() {
    this.metadata.initialize();
    pageScrolling();
    afterNextRender(() => {
      this.enhanced = true;
      // Once the lazy route has loaded and rendered too, mark the page as interactive:
      // end-to-end tests wait for this before sending input.
      void this.appRef
        .whenStable()
        .then(() => this.document.documentElement.setAttribute('data-hydrated', ''));
    });
    // Open a search requested while the dialog was still loading, as soon as it arrives.
    effect(() => {
      const search = this.search();
      if (!search || this.pendingSearchInvoker === undefined) return;
      const invoker = this.pendingSearchInvoker;
      this.pendingSearchInvoker = undefined;
      search.open(invoker);
    });
  }

  /** ⌘K / Ctrl+K opens search from anywhere; "/" from anywhere except text fields. */
  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.enhanced || event.defaultPrevented || event.altKey || event.shiftKey) return;
    const modified = event.ctrlKey || event.metaKey;
    const shortcut = modified ? event.key.toLowerCase() === 'k' : event.key === '/';
    if (!shortcut) return;
    const target = event.target as HTMLElement | null;
    if (!modified && target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    this.openSearch(this.document.activeElement);
  }

  protected openSearch(invoker: EventTarget | null): void {
    const search = this.search();
    if (search) {
      search.open(invoker);
      return;
    }
    this.pendingSearchInvoker = invoker;
    this.searchRequested.set(true);
  }
}

function normalizeRoutePath(url: string): string {
  return url.split(/[?#]/, 1)[0] ?? url;
}
