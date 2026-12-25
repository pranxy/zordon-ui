---
'@pranxy/zordon-ui': minor
---

Require daisyUI 5.8.3 or later. Tailwind CSS 4.1 remains the minimum.

- Steps: markers set their own state colors, so `step-*` classes no longer need registering with
  Tailwind, and they use system colors in forced-colors mode.
- Calendar: today no longer looks selected when another date is selected.
- Breadcrumbs: the trail stays aligned with the surrounding content.
- Dock and Menu: disabled items use the system disabled color in forced-colors mode.
- Button and Theme Controller: pressed buttons now look active, following daisyUI.
