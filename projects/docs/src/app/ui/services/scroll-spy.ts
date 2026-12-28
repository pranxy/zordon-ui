import { DOCUMENT } from '@angular/common';
import { afterRenderEffect, inject, linkedSignal, type Signal } from '@angular/core';

/** Fraction of the viewport height a section has to scroll past to become the current one. */
const READING_LINE = 0.25;

/**
 * The id of the section being read: the last one whose top has passed the reading line. It is the
 * first id until the page scrolls, on the server and in the browser. Call in an injection context.
 */
export function scrollSpy(ids: () => readonly string[]): Signal<string | undefined> {
  const document = inject(DOCUMENT);
  const active = linkedSignal((): string | undefined => ids()[0]);

  // Each section crossing the reading line, in either direction, triggers a new lookup.
  afterRenderEffect(onCleanup => {
    const view = document.defaultView;
    if (!view || !('IntersectionObserver' in view)) return;
    const sections = ids()
      .map(id => document.getElementById(id))
      .filter(element => element !== null);
    const observer = new view.IntersectionObserver(
      () => active.set(currentSection(document, sections, view)),
      { rootMargin: `0px 0px -${(1 - READING_LINE) * 100}% 0px` },
    );
    for (const section of sections) observer.observe(section);
    onCleanup(() => observer.disconnect());
  });

  return active.asReadonly();
}

function currentSection(
  document: Document,
  sections: readonly HTMLElement[],
  view: Window,
): string | undefined {
  // The last sections may be too short to reach the line: trust the link that was followed.
  if (view.scrollY + view.innerHeight >= document.documentElement.scrollHeight - 2) {
    const target = sections.find(section => `#${section.id}` === view.location.hash);
    if (target && target.getBoundingClientRect().top >= 0) return target.id;
  }
  const line = view.innerHeight * READING_LINE + 1;
  const passed = sections.filter(section => section.getBoundingClientRect().top <= line);
  return (passed.at(-1) ?? sections[0])?.id;
}
