# Design notes

What to keep when you change the look. The values live at the top of `docs/assets/styles.css`, and `test/ui.mjs` checks the page in a browser.

## The idea

The page is a tiled wall. Every fixed deadline sits on the hour it falls due, with a row for each day and a tile for each hour. The name is set in square Kufic, built from the same square tile, so corners are square everywhere.

## Colour

Colour carries a meaning or it is not used.

| Colour | Day | Night | Means |
|---|---|---|---|
| Ground | `#E6E5E1` | `#0C1430` | The page |
| Cobalt | `#1F3A8A` | `#1A2D6E` | The band with the name |
| Turquoise | `#0B7675` | `#22A098` | Time gone, and whatever you have chosen |
| Brick | `#B23A26` | `#C2402A` | Due within the hour, or past |
| Ochre | `#C4891A` | `#C4891A` | Due within six hours |
| Ink | `#1B1B1F` | `#E9E8E4` | Due later |

A deadline that has passed is a hollow brick tile. A duty with no fixed time has an outline and no fill.

## Type and spacing

- Kufam for the name, the headings and the figures that count. Noto Kufi Arabic for everything else, in Arabic and Latin.
- Sizes: 12, 13, 15, 16, 20, 22 and 26 pixels, and 84 for the next countdown (72 on a small desk, 56 on a phone).
- Spacing in steps of 4 pixels. Lines are 1 pixel, rings and focus 2.
- Countdowns read from left to right in both languages.

## Layout

- Arabic comes first and the page runs from right to left. English mirrors it.
- On a desk the incident stays beside the clock and scrolls on its own. Under 900 pixels it folds into one line above it.
- Under 760 pixels the tagline moves below the name, and under 560 it goes. Under 370 the Kufic name goes too, so the three buttons fit.
- The wall and the list of duties follow the width of their own column.

## Rules

- A time is never shown without the text it comes from.
- A tile with a deadline has a target of at least 24 pixels, even where the tile is narrower.
- No gradients and no shadows. Movement is short, and it stops for visitors who ask for less motion.
- The incident sheet prints black on white from either theme.
