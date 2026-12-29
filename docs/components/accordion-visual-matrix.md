# Accordion visual matrix

| Scenario            | Evidence                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Light desktop       | Joined and separated items; arrow, plus and no indicator; an open middle item with a header action; a restyled item; nested group; disabled item; native alternatives |
| Dark RTL mobile     | Billing lazy content open at 360px in the middle of a joined group; mirrored indicators, actions and padding                                                          |
| Interaction         | Single/multiple expansion, keyboard focus, preservation, nested isolation and deep links                                                                              |
| Motion and contrast | Reduced-motion captures; browser reduced-motion and forced-color focus checks                                                                                         |

Baselines: `accordion--light-desktop.png` and `accordion--dark-rtl-mobile.png` in the Chromium
visual snapshot directory. Human contrast, forced-color
painting, zoom/reflow, physical devices and Firefox/WebKit review remain pending.
