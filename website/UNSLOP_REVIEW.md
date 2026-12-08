# Unslop review

Method: Unslop by Damir Sokolovsky (CC BY 4.0, commit 620163e), signs list in references/signs.md. Screens read as images: desktop-home, tablet-text-200, phone-text-250 (3 of 3 allowed).

## Signs found in the first build
- Chart labels drawn as SVG text at fixed pixel sizes: on desktop the interval end labels crowded the points (0.019, 0.031 and 0.044 overlapped), and at 200 percent text the chart did not grow, so its labels were unreadable.
- Pen-mark sheet labels (system ids, trait names) were 12 px SVG text that did not scale with the reader's text size.
- Hero chart panel left a tall empty band under the plot.
- A heading word ("summarisers") ran past the phone width at 250 percent text.

## Signs not present
No gradients, glows, emoji, badges, uppercase tracked labels, exclamation marks or hype words. One accent (the red pen, #7c2d12 light, #f2a07b dark) marks the main finding, the main interval and the primary button only. Chrome is hairlines on neutral paper; headings use 500 and 600 weights.

## Fixes
- The chart is now HTML: each interval is a labelled row with a track, the tie band, the zero line, the interval and its point, and the value printed under the track in text that scales. The panel height now follows its three rows.
- The pen-mark sheet is sized in em, so it grows with text and scrolls inside its own named region; the same ratings are in the table disclosure.
- The heading now reads "expert ratings of 17 systems".

## Result
QA rerun after the fixes: 39 of 39 checks passed (qa/qa-report.json; earlier reports in qa/history/). The rerun screenshots were not reopened, because the 3-screenshot budget was spent on the first build; the 200 and 250 percent checks for overflow and squeezed text passed in the rerun.
