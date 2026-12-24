# Changelog

## Unreleased

- New look: a dark blue header with a plain mark and the name in letters, a stone ground, and one blue for what you have chosen and for the time that has gone.
- The hours are a line for each day with a tick for each hour. A mark stands at the minute a notice falls due and leads to its duty, and the time since discovery is drawn thick.
- The time left to each duty is set as a figure beside a rule in the colour of its urgency, not on a filled block.
- Fonts: Noto Sans Arabic for Arabic and Source Sans 3 for Latin, both self-hosted.
- The Arabic was gone over from start to end, and the English where it was unclear. No deadline, number or link changed.
- An About page on what the guide adds to the two books, a notice on the first visit and a short tour of the page.
- On a phone the incident summary is one plain line.
- In the list of what falls due at an hour, telling the people affected no longer reads as a notice to the authority.
- The page says what to do in plain words, "notify the Central Bank of Kuwait within" and "you have 2 authorities to notify", in place of a count of duties. The Arabic of the rules, the steps and the exercises was rewritten with it. No deadline, number or link changed.
- Everyone who has to be told immediately is named at the top, not only the first of them.
- When an incident reaches more than one country, an authority whose name does not say its country is followed by it.
- A rule for personal data is marked as such, so the same authority listed twice is no longer a puzzle.
- Fixed: at low and medium severity the UAE central bank's four-hour notice stood beside a line that said notice was required from high severity upward. That line belongs to its further 72-hour notice, and now says so.

## 0.7.0 (2026-12-19)

- Saudi Arabia: the NCA schedule of cybersecurity violations and penalties, published on 30 October 2026 under the Statutory Enablers of Royal Decree M/117, is now in the register. Not telling NCA immediately of a risk, threat or breach, actual or potential, through the Haseen portal is a medium violation, fined from SAR 10,000 for a micro enterprise to SAR 500,000 for a large one. Not acting on NCA alerts and incident response decisions within the set periods is a high violation, fined up to SAR 5 million.
- The figures were read in the schedule itself, Article 4, violations 25 and 26, and the duty links the published document.
- The register now holds 23 duties, 18 read in the official text.

## 0.6.0 (2026-11-06)

- New look: a cobalt band with the name in square Kufic, a light ground by day and dark blue by night, square corners and flat controls.
- The wall of hours replaces the route. It has a row for each day and a tile for each hour. A tile with a deadline takes the colour of its urgency and leads to its duty. The time since discovery is filled in, and empty days fold into one line.
- The duties are one list with columns for the time left, the authority, the stage and time, and the source. Duties with no fixed time come after, then those that do not apply at the chosen grade.
- The time of discovery is now the first field, because every countdown starts from it.
- Fonts: Kufam for the name, headings and figures, Noto Kufi Arabic for the rest. Both are self-hosted.
- On a phone the wall keeps all 24 hours of each day, and nothing spills on a 320-pixel screen.
- The SDAIA breach rule is now read in the official text, Article 24 of the PDPL Implementing Regulation: 72 hours from becoming aware. The link opens the regulation itself. The register holds 17 duties read in the official text and 5 confirmed by secondary sources.

## 0.5.0 (2026-11-06)

- Day and night themes. The page follows the device unless you choose.
- Colour is used for deadlines only: red in the last hour and after a deadline passes, amber in the last six hours.
- A route of deadlines from the time of discovery, with each stop leading to its authority.
- The next notice leads the page with its own countdown. A notice due immediately is named above it.
- On a phone the incident folds into a summary above the clock.
- Fixed: Arabic letters joined across neighbouring elements and cut the last letter of some names, and neighbouring words ran together when read aloud or copied.
- The incident sheet prints black on white from either theme.

## 0.4.1 (2026-10-02)

- External link check over every source, secondary and authority link and the links in README and NOTICE, run by preflight: a 404 or 410 fails, sites that refuse robots are reported.
- Fixed the QFC source link, which had moved, to the official breach reporting form that states the 72-hour rule.
- The browser test checks that no English word is left in the Arabic page and no Arabic in the English one.
- MCP: the overview lists the free zones and the duty list filters by zone.
- Using a tabletop scenario's countries now drops free zones outside them.
- Fixed a stray "null" that the tabletop panel printed before the exercise ended, and the browser test now fails on any stray null, undefined or NaN in either language.
- The site is served over HTTPS on najjab.3li.info.

## 0.4.0 (2026-10-02)

- Financial free zones: pick DIFC, ADGM or QFC beside the country and their data protection duties join the clock, while federal duties stay for work outside the zone.
- DIFC Commissioner of Data Protection (as soon as practicable), ADGM Office of Data Protection (72 hours where feasible) and QFC Data Protection Office (72 hours), each read in the official text.
- The register now holds 22 duties, 16 read in the official text.

## 0.3.1 (2026-10-02)

- Oman Cyber Defense Centre: the duty of government entities and critical infrastructure operators to report cyber incidents, recorded by the National Cyber Security Index, with no published period.
- The register now holds 19 duties. Three authorities remain under verification.

## 0.3.0 (2026-10-02)

- Calendar file: every deadline with a fixed time as an iCalendar event with a reminder 15 minutes before it, from the site and from the new `najjab_calendar` MCP tool.
- Bahrain National Cyber Security Center: its national incident response plan makes reporting the affected entity's role, with no fixed period.
- The register now holds 18 duties, 13 read in the official text. Four authorities remain under verification.

## 0.2.0 (2026-10-02)

- Central Bank of the UAE: Operational Risk Management Regulation, in force since 14 September 2026, with the 4-hour notice, the 24-hour summary report, the notice on return to normal operations and the 72-hour notice for high-risk incidents.
- Central Bank of Bahrain: the one-hour call, the two-hour preliminary report and the 10-day full report for bank licensees.
- Qatar Central Bank: data breaches at licensed financial institutions go to QCB under its incident reporting guidelines and to NCSA and the Ministry of Interior.
- The register now holds 17 duties, 12 read in the official text. Five authorities remain under verification.
- Follow-up notices within a duty are listed in the order they fall due.

## 0.1.0 (2026-10-02)

First release.

- Register of 14 notification duties across Kuwait, Saudi Arabia, the UAE, Qatar, Bahrain and Oman, 9 read in the official text and 5 confirmed by named secondary sources.
- Notification clock: deadlines computed from the discovery time, ordered by what is due first, with live countdowns in the user's time zone and the country's.
- Playbooks for ransomware, business email compromise, data breach and exposed cloud access keys.
- Notice draft in Arabic and English, tabletop exercises with timed developments, and the full register with the authorities still being verified.
- MCP server with seven read-only tools and no dependencies.
