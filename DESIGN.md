# Design notes

What to keep when you change the look. The values live at the top of `docs/assets/styles.css`, and `test/ui.mjs` checks the page in a browser.

## The idea

The page is a working sheet for one incident. What you know about it stands on one side, and on the other who has to be told, soonest first. Nothing on it is there for ornament: every line, mark and colour says something about a deadline.

## Colour

Colour carries a meaning or it is not used.

| Colour | Day | Night | Means |
|---|---|---|---|
| Ground | `#eae9e5` | `#0f141a` | The page |
| Dark blue | `#152d52` | `#152d52` | The header, the same blue as the ground of the mark |
| Blue | `#1d5aa0` | `#8dbcf0` | What you have chosen, and the time gone since discovery |
| Red, orange by night | `#a8241b` | `#f0914a` | Due within the hour, or past |
| Brown, yellow by night | `#80580d` | `#dcb665` | Due within six hours |
| Black, white by night | `#1b1b19` | `#e9eef3` | Due later |

A mark whose time has passed is hollow. A duty with no fixed time has a grey rule and no figure.

## The line of hours

- Each day is one line from 00 to 24 in the visitor's own time, with a tick at every hour and a longer one at every sixth.
- A mark stands at the minute a notice falls due, with the number of notices beside it when there is more than one. It leads to the first of them in the list.
- The time since discovery is a thick line, and the present moment a line across the day.
- The hours before 06 and after 18 have a slightly darker ground.
- Empty days fold into one dashed line that says how many they are.

## Type and spacing

- Source Sans 3 for Latin and Noto Sans Arabic for Arabic, at 400 and 700. Both have figures of one width, so a countdown does not move as it runs.
- Sizes: 13, 14, 16, 17, 21, 23 and 28 pixels, and 60 for the next countdown (54 on a small desk, 48 on a phone).
- Spacing in steps of 4 pixels. Lines are 1 pixel, focus 2, the rule beside a countdown 3.
- Countdowns read from left to right in both languages.

## Layout

- Arabic comes first and the page runs from right to left. English mirrors it.
- On a desk the incident stays beside the clock and scrolls on its own. Under 900 pixels it folds into one line above it.
- Under 760 pixels the tagline moves below the name, and under 560 it goes. Under 340 the mark goes too, so the three buttons fit.
- The line of hours and the list of duties follow the width of their own column.

## Rules

- A time is never shown without the text it comes from.
- A mark has a target of at least 24 pixels, even where the hours are narrower.
- Corners are square. No gradients and no shadows. Movement is short, and it stops for visitors who ask for less motion.
- The incident summary prints black on white from either theme.
