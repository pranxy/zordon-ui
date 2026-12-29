# Data Table accessibility review

Status: Automated verification complete; human review pending. DSP-17 is not Done.

Automated evidence covers native table roles, names of every control, sorted, selected, mixed and
expanded states, keyboard operation, focus after sorting and expanding, RTL, SSR and hydration, and
axe with WCAG A and AA rules. It does not show what a screen reader says.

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

| #   | Do this                                                           | You should hear                                                            | Result |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- | ------ |
| 1   | Go to the "Components" table                                      | Table, its name "Components", 4 rows and 3 columns                         |        |
| 2   | Move down the "Group" column                                      | The row name, such as "Alert", then "Feedback"                             |        |
| 3   | Move right along a row                                            | The column name, such as "Group", then the value                           |        |
| 4   | Listen for the word "clickable" on ordinary cells of "Components" | Ideally nothing. Note it if you hear it: these rows do nothing on a click  |        |
| 5   | In "Sorted components", `Tab` to "Name"                           | "Name", button, and that the column is sorted ascending                    |        |
| 6   | Press `Enter`                                                     | That it is now sorted descending. Focus stays on "Name"                    |        |
| 7   | In "Your components", `Tab` to the first checkbox                 | "Select all rows", checkbox, partly checked                                |        |
| 8   | `Tab` on to the "Button" row                                      | "Select Button", checkbox, not checked; then "Details of Button", expanded |        |
| 9   | Press `Enter` on "Details of Button", twice                       | Collapsed, then expanded. Focus stays on the button                        |        |
| 10  | Move down by cell from the "Button" row while it is expanded      | "Button renders the btn class", then the "Alert" row                       |        |
| 11  | Move by cell to the header above the expand buttons               | "Details"                                                                  |        |
| 12  | Press `Space` on "Select all rows"                                | Checked, then "4 selected"                                                 |        |

Record the screen reader, browser, versions and date with the results.

## Other pending human gates

- WebKit, touch, forced colors, 200% zoom and 400% reflow, and long translated labels.
- `rowClick` works with a pointer only. Applications must offer the same action through a link or button.
