# UI spec: Evaluating Evaluation Metrics, within one article

## Audience and job
A reader who knows NLG evaluation (the paper's authors, a reviewer, a student) and has two minutes. The page has one job: show what the paper measured across systems, what we measured inside single articles, and let the reader open one article's ratings and check the arithmetic.

## Research object and direction
The object is an expert's marking sheet: three experts each give every one of 16 system summaries a 1 to 5 score for Coherence and Relevance. The page reads as a stack of marked sheets on a desk, plain paper, dark ink, one red correction pen.
- Character: exact, patient, a little dry.
- World: grading sheets, a red pen, ruled columns.
- Moment: the rating sheet, where each expert's marks sit on a 1 to 5 rule and agreement shows as marks that land together.
- Signature: three pen marks, one per expert (filled dot, open ring, square), used in the sheet, the legend and the tau list, never as decoration elsewhere.

## Type pairing
Avenir Next (system, with Segoe UI and sans-serif fallbacks) for headings and labels at 500 and 600; Iowan Old Style (with Palatino and Georgia fallbacks) for body text at 400; Menlo for figures, with tabular numerals. Scale 14, 16, 20, 25, 32 px; body line height 1.6.

## Palette and contrast
Light: paper #f5f5f3, sheet #ffffff, ink #23211f, ink-2 #4f4b46, muted #635e57, accent (red pen) #7c2d12. Dark: desk #1b1a19, sheet #242321, ink #ecebe8, ink-2 #c9c5bf, muted #aaa49c, accent #f2a07b. Hairlines are ink at 12 percent. Every text and line pair is in palette.json and checked by `prt contrast`; all text pairs reach 4.5 to 1, the accent on paper reaches about 9 to 1.

## Spacing
4 px grid: 8, 16, 24, 32, 48. Sheet rows 24 px tall; panels pad 24; sections 48 apart.

## Layout archetype
Marking-sheet split. First screen: left column holds the question, what the paper showed, our within-article finding with its denominator, the system-level control, one saved article and one action; right column holds the one measured chart (three intervals on one axis with the plus or minus 0.05 tie band). Below: the paper, our extension, the rating sheet application, checks, then disclosures. Under 56 rem everything stacks in reading order.

## Signature visualisation
The rating sheet: for one article, 16 rows (systems) by two panels (Coherence, Relevance), each panel a 1 to 5 rule with three pen marks. A second article can sit beside it for comparison. The nine taus behind the article's gap are listed with the same pen marks naming the experts.

## Control states
Buttons and selects are 44 px tall, 1 px ink hairline border, sheet background; hover darkens the border to ink; focus is a 3 px accent outline with 2 px offset; the play button reads Play, Pause or Replay; disabled never used. Loading uses `aria-busy` on the status line; a failed load shows an explained message and Retry.

## Motion
One user-started playback steps the sheet through the 60 cohort articles, 900 ms per step, finite, pausable, paused when the tab is hidden. Under reduced motion the Play button is hidden and the sheet stays on the chosen article. No other motion.

## Copy tone
Plain, specific, numbers with denominators, sentence case, no exclamation marks. Headings name the setting they describe (17 released models, 16 public models, within 60 articles, system level on the same 60). The sensitive baseline result sits in the paper section as a setup difference, not on the first screen.

## References used
1. The paper's Table 1 layout (Xiao et al., EMNLP 2023): decided the trait by expert naming (Expert 1 Coherence) used in the sheet and tau list.
2. SummEval annotation format (Fabbri et al. 2021): decided the 1 to 5 rule per trait and the 16 system rows.
3. Unslop by Damir Sokolovsky (CC BY 4.0, commit 620163e): decided quiet chrome with one rich moment, one accent, sentence case, 4 px grid.
4. Forest-plot convention from meta-analysis reporting: decided the interval chart with a shaded equivalence band and a zero line.
