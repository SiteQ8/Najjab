# <img src="docs/about/mark.svg" width="36" height="36" alt="" align="center"> Najjab | نجاب

<!-- film -->
![Ten seconds of Najjab: a bank in three countries loses data and sees the seven authorities it has to notify, and by when](docs/about/flow-en.gif)

There has been a breach. Who to notify in the six Gulf states, and how long you have left.

**[Open it](https://najjab.3li.info/)** | [How it works](https://najjab.3li.info/about/en/) | [بالعربية](#بالعربية)
<!-- /film -->

A guide to the first hours of a cyber incident in the Gulf. You say where you operate, what your sector is, what happened and when it was discovered. Najjab lists every authority you must notify, soonest first, with the time left and the source of each deadline. It covers Kuwait, Saudi Arabia, the UAE, Qatar, Bahrain and Oman, in Arabic and English, and comes with an MCP server.

## How to use it

1. **Describe the incident.** Choose the countries and financial free zones you operate in, your sector, the type of incident, its severity, and the time it was discovered.
2. **See what is due first.** The top of the page names the next notice and counts down to it. Under it is a line for each day with a tick for each hour, and a mark where a notice falls due.
3. **Go through the authorities.** Each one has its deadline in your time and in its own country's, the reports it wants afterwards, and a link to the text the deadline comes from.
4. **Follow the playbook.** There is one for ransomware, business email compromise, data breach and exposed cloud access keys. Each goes from the signs and the first hour to containment, eradication, recovery, the evidence to keep and the review.
5. **Write the notice.** The draft gathers the facts every notice needs, in both languages, and is addressed to the authorities this incident concerns. Where an authority has its own form, use that.
6. **Share it with the team.** Add the deadlines to a calendar with a reminder 15 minutes before each, print the incident summary, or send the address of the page.
7. **Rehearse.** Each type of incident has a tabletop exercise with timed developments and questions for the room.

There is no account and no tracking, and your choices are stored in your browser. The address of the page carries the countries, sector, type, severity and time of the incident so that your team sees the same countdowns. Send it only to people who should know. What you write in the notice draft is not in it.

<img src="docs/screens/phone.png" alt="The page on a phone at night, in Arabic" width="300">

## Coverage

| Country | Authority | Duty | First notice | Verified in |
|---|---|---|---|---|
| Kuwait | Central Bank of Kuwait | Cyber incidents (CORF control area 8.2.2) | High within 1 hour, medium within 4 hours of discovery | Official text |
| Kuwait | Central Bank of Kuwait | Personal data breach (CORF control 5.11.2.4) | On the incident reporting timelines | Official text |
| Kuwait | National Cyber Security Center | Cyber incidents (NBCC control RS-1) | Promptly, within the Center's timelines | Official text |
| Kuwait | CITRA | Personal data breach at licensed providers (Resolution 26 of 2024) | Within 24 hours of awareness | Secondary source |
| Saudi Arabia | SDAIA | Personal data breach (PDPL Implementing Regulation, Article 24) | Within 72 hours of awareness | Official text |
| Saudi Arabia | SAMA | Medium and high incidents (Cyber Security Framework 3.3.15) | Immediately | Official text |
| Saudi Arabia | SAMA | Incidents affecting customers (IT Governance Framework 3.3.8) | Immediately, detailed report within 5 days | Official text |
| Saudi Arabia | SAMA | Payment service providers (Payments Implementing Regulations, Article 121(2)) | Immediately, medium and higher | Official text |
| Saudi Arabia | NCA | Government and critical national infrastructure (ECC-2:2024, 2-13-3) | No fixed period | Official text |
| Saudi Arabia | NCA | Any risk, threat or breach, actual or potential (Violations and Penalties Schedule, violations 25 and 26) | Immediately, fines up to SAR 500,000 for not reporting | Official text |
| UAE | Central Bank of the UAE | Events affecting critical operations (Operational Risk Management Regulation, Articles 15.2 and 15.3) | Within 4 hours, summary report within 24 hours, high-risk incidents within 72 hours | Official text |
| UAE | UAE Data Office | Personal data breach (Decree by Law 45 of 2021, Article 9) | Upon awareness, period left to executive regulations | Secondary source |
| UAE (DIFC) | DIFC Commissioner of Data Protection | Personal data breach (DIFC Law No. 5 of 2020, Articles 41 and 42) | As soon as practicable | Official text |
| UAE (ADGM) | ADGM Office of Data Protection | Personal data breach (Data Protection Regulations 2021, Articles 32 and 33) | Within 72 hours of awareness where feasible | Official text |
| Qatar | NCSA | Critical incidents (NIA Standard v2.1, IM 8) | Within 2 hours of identification | Official text |
| Qatar | NCSA | Personal data breach (PDPPL breach notification guideline) | Within 72 hours | Official text |
| Qatar | Qatar Central Bank | Data breaches at licensed financial institutions (Data Handling and Protection Regulation, Article 16) | Under QCB incident reporting guidelines, also to NCSA and the Ministry of Interior | Official text |
| Qatar (QFC) | QFC Data Protection Office | Personal data breach at QFC firms (Data Protection Regulations 2021, Article 31) | Within 72 hours of awareness | Official text |
| Bahrain | Central Bank of Bahrain | Bank incidents affecting customers or critical services (Rulebook OM-5.5.57 and OM-5.5.58) | Call within 1 hour, Section A within 2 hours, Section B within 10 days | Official text |
| Bahrain | National Cyber Security Center | Incidents at government entities and critical national infrastructure (National Cybersecurity Incident Response Plan) | No fixed period | Official text |
| Bahrain | Personal Data Protection Authority | Personal data breach (Resolution 43 of 2022, Article 4(2)) | Within 72 hours of discovery | Secondary source |
| Oman | Ministry of Transport, Communications and IT | Personal data breach (Ministerial Decision 34 of 2024, Articles 30 and 32) | Within 72 hours of awareness | Secondary source |
| Oman | Cyber Defense Centre | Incidents at government entities and critical infrastructure (Royal Decree 64/2020) | No published period | Secondary source |

Not in the register yet, because we have not read their rules in an official or reliable source: the cyber incident timeline of Qatar Central Bank, the Central Bank of Oman and the UAE Cyber Security Council.

**Official text** means the duty was read in the document the authority published, and the link is there. **Secondary source** means law firms or other named references confirm it, and we have not read the official text. Every duty carries one or the other, and additions are dated in the [changelog](CHANGELOG.md).

Each authority grades severity in its own way, so choose the grade your own classification gives. A critical incident takes the highest grade an authority defines. An authority whose rule starts only at a higher grade is listed as not required, with the reason.

## MCP server

A read-only server with no dependencies that works offline from the same data and answers in Arabic or English.

```json
{
  "mcpServers": {
    "najjab": { "command": "npx", "args": ["-y", "github:SiteQ8/Najjab"] }
  }
}
```

From a clone, run `node mcp/server.mjs`. To try it without a client, run `npm run selftest`.

| Tool | What it answers |
|---|---|
| `najjab_overview` | Countries, authorities, verification levels and what is still being verified |
| `najjab_list_obligations` | Duties by country, free zone, trigger or sector |
| `najjab_get_obligation` | One duty with every deadline, its source and its secondary sources |
| `najjab_deadlines` | Every duty an incident triggers, soonest first, with due times counted from the discovery time |
| `najjab_playbook` | The playbook for a type of incident |
| `najjab_tabletop` | The tabletop exercise for a type of incident |
| `najjab_calendar` | An .ics file with one event for each timed deadline and a reminder 15 minutes before |
| `najjab_draft_notice` | A notice draft in Arabic or English, addressed to the authorities concerned |

## Work on it

Node 18 or later, no dependencies.

```sh
npm run build      # check data/src and write docs/data/bundle.json
npm test           # data, engine, server and page tests
npm run test:ui    # the page in a real browser, needs Playwright
npm run links      # ask every source link whether it still answers
npm run preflight  # build, tests, self test and links together
```

The site is plain HTML, CSS and JavaScript under `docs/`. The data lives in `data/src/`: the duties in `obligations.json`, then `playbooks.json`, `tabletop.json` and the interface texts in `ui.json`. The site and the server read the one `bundle.json` made from them. [DESIGN.md](DESIGN.md) says what to keep when you change the look.

## The name

A najjab (نجاب) was the courier who carried messages between towns on a fast camel.

## بالعربية

<div dir="rtl">

<!-- film-ar -->
![عشر ثوان من نجاب، بنك يعمل في ثلاث دول تتسرب منه بيانات فيرى الجهات السبع التي عليه إبلاغها وموعد كل منها](docs/about/flow.gif)

وقع اختراق؟ هنا من تبلغ وكم بقي من المهلة، في دول الخليج العربي الست.

**[افتحها](https://najjab.3li.info/)** | [شرحها](https://najjab.3li.info/about/)
<!-- /film-ar -->

نجاب دليل للساعات الأولى من أي حادثة سيبرانية في دول الخليج العربي، تذكر له أين تعمل وما قطاعك وما الذي حدث ومتى اكتشفته، فيعرض لك كل جهة عليك إبلاغها بدءا بالأقرب موعدا، وأمام كل منها الوقت المتبقي والنص الذي يلزمك بذلك، ويغطي الكويت والسعودية والإمارات وقطر والبحرين وعمان.

### كيف تستخدمه

1. اكتب متى اكتشفت الحادثة، ثم اختر الدول والمناطق الحرة المالية والقطاع وما حدث ودرجة الخطورة.
2. انظر في أعلى الصفحة إلى أول جهة عليك إبلاغها والوقت المتبقي، وتحتها خط لكل يوم عليه علامة عند كل موعد.
3. راجع الجهات واحدة بعد الأخرى، فأمام كل منها آخر موعد بتوقيتك وبتوقيت دولتها، وما تطلبه بعد ذلك من تقارير، ورابط النص الذي يلزمك بذلك.
4. اتبع خطوات الاستجابة لبرمجيات الفدية أو اختراق البريد التجاري أو خرق البيانات أو تسرب مفاتيح الوصول السحابية، من الساعة الأولى إلى ما بعد الحادثة.
5. اكتب البلاغ من المسودة الجاهزة بالعربية والإنجليزية، وإن كان للجهة نموذج خاص فاستخدمه.
6. أشرك فريقك، فأضف المواعيد إلى التقويم أو اطبع ملخص الحادثة أو أرسل رابط الصفحة.
7. تدرب مع فريقك قبل أن تقع الحادثة، فلكل نوع تمرين فيه موقف وأحداث بأوقاتها وأسئلة للنقاش.

لا يطلب نجاب حسابا ولا يتتبع أحدا، واختياراتك محفوظة في متصفحك، أما رابط الصفحة ففيه الدول والقطاع ونوع الحادثة ودرجتها ووقتها حتى يرى فريقك المواعيد نفسها، فلا ترسله إلا إلى من يعنيه الأمر، وليس فيه ما تكتبه في مسودة البلاغ.

### من أين جاءت المواعيد

في نجاب 23 قاعدة إبلاغ، قرأنا 18 منها في النص الرسمي الذي نشرته الجهة، والخمس الباقية أكدتها مصادر ثانوية مذكورة بأسمائها ولم نقرأ نصها الرسمي.

تجدها كلها بالعربية في الموقع تحت «قواعد الإبلاغ في كل دولة»، ولم نضف إليها بعد مهلة الإبلاغ عن الحوادث السيبرانية عند مصرف قطر المركزي، ولا قواعد البنك المركزي العماني ومجلس الأمن السيبراني في الإمارات، لأننا لم نقرأها في مصدر رسمي أو موثوق.

### تنبيه

نجاب مرجع عملي ولا يغني عن الاستشارة القانونية، والمعتمد دائما هو النص الرسمي.

</div>

<!-- about -->
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

A new deadline enters Najjab first, with its source, and goes from there into my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Readers build this table in Exercise 4.3 and find the clocks in an appendix.

Najjab is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## في كتابي

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

كل مهلة جديدة تضاف إلى نجاب أولا مع مصدرها، ومنه تنتقل إلى كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/)، وفي تمارين الفصل الخامس عشر يبني القارئ جدول الإبلاغ هذا بيده.

نجاب من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## License

MIT. Najjab is a practical reference and not legal advice, so always act on the official text. Sources and provenance are in [NOTICE.md](NOTICE.md), and the fonts are under the SIL Open Font License in `docs/about/fonts/OFL.txt`.
