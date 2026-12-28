import { catalogueEntries, type CatalogueEntry } from './component-catalogue';

/**
 * What identifies each component in code: its selector in the library, the daisyUI class it
 * renders, and its page on daisyui.com. Used by the component index, search and every component
 * page, so a selector is written once. Keep in step with `selector:` in projects/components.
 */
type ReferenceInput = readonly [selector: string, daisyClass: string, daisyPage?: string];

export const componentReferences: Readonly<Record<string, ReferenceInput>> = {
  'button': ['button[zdButton]', 'btn', 'button'],
  'dropdown': ['[zdDropdown]', 'menu', 'dropdown'],
  'fab': ['zd-fab', 'btn btn-circle', 'fab'],
  'modal': ['ng-template[zdModal]', 'modal-box', 'modal'],
  'swap': ['[zdSwap]', 'swap'],
  'theme-controller': ['[zdThemeController]', 'data-theme', 'theme-controller'],
  'accordion': ['[zdAccordion]', 'collapse', 'accordion'],
  'avatar': ['[zdAvatar]', 'avatar'],
  'aura': ['[zdAura]', 'aura'],
  'badge': ['[zdBadge]', 'badge'],
  'card': ['[zdCard]', 'card'],
  'carousel': ['[zdCarousel]', 'carousel'],
  'chat-bubble': ['[zdChat]', 'chat'],
  'collapse': ['[zdCollapse]', 'collapse'],
  'countdown': ['[zdCountdown]', 'countdown'],
  'diff': ['[zdDiff]', 'diff'],
  'hover-3d': ['[zdHover3d]', 'hover-3d'],
  'hover-gallery': ['[zdHoverGallery]', 'hover-gallery'],
  'kbd': ['kbd[zdKbd]', 'kbd'],
  'list': ['[zdList]', 'list'],
  'stat': ['[zdStats]', 'stats', 'stat'],
  'status': ['[zdStatus]', 'status'],
  'table': ['[zdTable]', 'table'],
  'text-rotate': ['[zdTextRotate]', 'text-rotate'],
  'timeline': ['[zdTimeline]', 'timeline'],
  'breadcrumbs': ['zd-breadcrumbs', 'breadcrumbs'],
  'dock': ['zd-dock', 'dock'],
  'link': ['a[zdLink]', 'link'],
  'megamenu': ['[zdMegamenu]', 'megamenu'],
  'menu': ['zd-menu', 'menu'],
  'navbar': ['zd-navbar', 'navbar'],
  'pagination': ['zd-pagination', 'join btn', 'pagination'],
  'steps': ['zd-steps', 'steps'],
  'tabs': ['zd-tabs', 'tabs tab', 'tab'],
  'alert': ['zd-alert', 'alert'],
  'loading': ['zd-loading', 'loading'],
  'progress': ['zd-progress', 'progress'],
  'radial-progress': ['zd-radial-progress', 'radial-progress'],
  'skeleton': ['zd-skeleton', 'skeleton'],
  'toast': ['zd-toast-outlet', 'toast'],
  'tooltip': ['[zdTooltip]', 'tooltip-content', 'tooltip'],
  'calendar': ['zd-calendar', 'btn', 'calendar'],
  'checkbox': ['input[zdCheckbox]', 'checkbox'],
  'fieldset': ['fieldset[zdFieldset]', 'fieldset'],
  'file-input': ['input[zdFileInput]', 'file-input'],
  'filter': ['[zdFilter]', 'filter'],
  'label': ['label[zdLabel]', 'label'],
  'radio': ['input[zdRadio]', 'radio'],
  'range': ['input[zdRange]', 'range'],
  'rating': ['[zdRating]', 'rating'],
  'select': ['select[zdSelect]', 'select'],
  'text-input': ['input[zdTextInput]', 'input'],
  'textarea': ['textarea[zdTextarea]', 'textarea'],
  'toggle': ['input[zdToggle]', 'toggle'],
  'validator': ['[zdValidator]', 'validator'],
  'otp': ['zd-otp', 'input', 'otp'],
  'divider': ['[zdDivider]', 'divider'],
  'drawer': ['zd-drawer', 'drawer'],
  'footer': ['[zdFooter]', 'footer'],
  'hero': ['[zdHero]', 'hero'],
  'indicator': ['[zdIndicator]', 'indicator'],
  'join': ['[zdJoin]', 'join'],
  'mask': ['[zdMask]', 'mask'],
  'stack': ['[zdStack]', 'stack'],
  'browser-mockup': ['[zdBrowserMockup]', 'mockup-browser'],
  'phone-mockup': ['', 'mockup-phone'],
  'window-mockup': ['', 'mockup-window'],
  'code-mockup': ['[zdCodeMockup]', 'mockup-code'],
};

export interface ComponentReference {
  readonly entry: CatalogueEntry;
  /** Empty for components that are not implemented yet. */
  readonly selector: string;
  readonly daisyClass: string;
  readonly daisyUrl: string;
  readonly sourceUrl: string;
}

export function componentReference(id: string): ComponentReference {
  const entry = catalogueEntries.find(candidate => candidate.id === id);
  const reference = componentReferences[id];
  if (!entry || !reference) throw new Error(`Unknown component: ${id}`);
  const [selector, daisyClass, daisyPage = daisyClass] = reference;
  return {
    entry,
    selector,
    daisyClass,
    daisyUrl: `https://daisyui.com/components/${daisyPage}/`,
    sourceUrl: `https://github.com/pranxy/zordon-ui/tree/master/projects/components/${id}/src`,
  };
}
