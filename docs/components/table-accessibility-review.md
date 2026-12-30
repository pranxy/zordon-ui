# Table accessibility review: rows the table draws

Status: Automated verification and a scripted NVDA run complete; human review pending. DSP-17 is not Done.

Automated evidence covers native table roles, names of every control, sorted, selected, mixed and
expanded states, keyboard operation, focus after sorting and expanding, RTL, SSR and hydration, and
axe with WCAG A and AA rules. The checklist below covers what a screen reader says.

## Screen-reader checklist

Use the Table page of the documentation site, `/components/table`. Test NVDA with Chrome or Firefox on
Windows, and VoiceOver with Safari on macOS. The exact words and their order differ per screen reader;
check that the information is there and is said once.

**NVDA:** start it from the Start menu or with `Ctrl+Alt+N`; quit with `Insert+Q`, then `Enter`. `T` goes to
the next table and may stop on its name: press `Down arrow` until you hear the first column name. Then
`Ctrl+Alt+arrow` moves by cell. `Tab` moves by control.

**VoiceOver:** `Command+F5` starts and stops it. The VO key is `Ctrl+Option`. `VO+Command+T` goes to the
next table and `VO+arrow` moves by cell. If `Tab` skips buttons or checkboxes, turn on Keyboard
navigation in System Settings > Keyboard, or press `Option+Tab` in Safari.

| #   | Do this                                                           | You should hear                                                            | NVDA result         |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------- |
| 1   | Go to the "Components" table                                      | Table, its name "Components", 4 rows and 3 columns                         | Pass                |
| 2   | Move down the "Group" column                                      | The row name, such as "Alert", then "Feedback"                             | Pass                |
| 3   | Move right along a row                                            | The column name, such as "Group", then the value                           | Pass                |
| 4   | Listen for the word "clickable" on ordinary cells of "Components" | Ideally nothing. Note it if you hear it: these rows do nothing on a click  | Pass after a fix    |
| 5   | In "Sorted components", `Tab` to "Name"                           | "Name", button, and that the column is sorted ascending                    | Pass, Chromium only |
| 6   | Press `Enter`                                                     | That it is now sorted descending. Focus stays on "Name"                    | Pass, Chromium only |
| 7   | In "Your components", `Tab` to the first checkbox                 | "Select all rows", checkbox, partly checked                                | Pass, Chromium only |
| 8   | `Tab` on to the "Button" row                                      | "Select Button", checkbox, not checked; then "Details of Button", expanded | Pass, Chromium only |
| 9   | Press `Enter` on "Details of Button", twice                       | Collapsed, then expanded. Focus stays on the button                        | Pass, Chromium only |
| 10  | Move down by cell from the "Button" row while it is expanded      | "Button renders the btn class", then the "Alert" row                       | Pass                |
| 11  | Move by cell to the header above the expand buttons               | "Details"                                                                  | Pass                |
| 12  | Press `Space` on "Select all rows"                                | Checked, then "4 selected"                                                 | Pass                |

The NVDA results are from 2026-12-29: NVDA 2026.3.2 with Chromium 151.0.7922.34 and Firefox 153.0 on Windows 11,
driven by a script that recorded the speech.

- Step 4 first failed: NVDA said "clickable" on every row. The table now has a click listener only when
  `rowClick` is used. A second run in both browsers confirmed that the word is gone, also on the rows of a
  table that uses `rowClick`.
- Step 10 is wordy: NVDA says "Select all rows, column 1 through 4" before the content of an expanded row.
- A script cannot judge whether the speech is clear or tiring. A person who uses a screen reader should
  still go through the list, and VoiceOver has not been tested.

Record the screen reader, browser, versions and date with new results.

## Other pending human gates

- WebKit, touch, forced colors, 200% zoom and 400% reflow, and long translated labels.
- `rowClick` works with a pointer only. Applications must offer the same action through a link or button.
