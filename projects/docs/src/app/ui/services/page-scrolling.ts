import { DOCUMENT } from '@angular/common';
import { afterNextRender, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, Scroll } from '@angular/router';

/**
 * Scrolls after client-side navigation the way full page loads do: to the linked section, back to
 * where the reader was on Back, or to the top of a new page. Changing only the query string, as
 * the component filter and some live examples do, leaves the page where it is; the router's own
 * restoration can't tell those apart. Needs `withInMemoryScrolling()` for the `Scroll` events.
 * Call in an injection context.
 */
export function pageScrolling(): void {
  const document = inject(DOCUMENT);
  const router = inject(Router);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const view = document.defaultView;
    if (!view) return;
    let page = pathOf(router.url);

    router.events.pipe(takeUntilDestroyed(destroyRef)).subscribe(event => {
      if (!(event instanceof Scroll)) return;
      const previous = page;
      page = pathOf(router.url);
      const samePage = page === previous;
      // The browser has already placed the first page.
      if (event.routerEvent.id === 1) return;

      if (event.position) {
        const [left, top] = event.position;
        view.scrollTo({ left, top, behavior: 'instant' });
      } else if (event.anchor) {
        // Within a page the style sheet decides whether to animate.
        document
          .getElementById(event.anchor)
          ?.scrollIntoView({ behavior: samePage ? 'auto' : 'instant' });
      } else if (!samePage) {
        view.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
  });
}

function pathOf(url: string): string {
  return url.split(/[?#]/, 1)[0] ?? url;
}
