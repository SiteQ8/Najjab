<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/about/logo-dark.svg">
    <img src="docs/about/logo.svg" height="84" alt="Najjab">
  </picture>
</p>
<!-- /logo -->

# Najjab | نجاب

A guide to the first hours of a cyber incident in the Gulf. You say where you operate, what your sector is, what happened and when it was discovered. Najjab lists every authority you must notify, soonest first, with the time left and the source of each deadline. It covers Kuwait, Saudi Arabia, the UAE, Qatar, Bahrain and Oman, in Arabic and English, and comes with an MCP server.

Open it at **https://najjab.3li.info**

[بالعربية](#بالعربية)

![The page in Arabic: the incident on the right, then the next notice with its countdown, the wall of hours and the duties](docs/screens/desk.png)

## How to use it

1. **Describe the incident.** Choose the countries and financial free zones you operate in, your sector, the type of incident, its severity, and the time it was discovered.
2. **See what is due first.** The top of the page names the next notice and counts down to it. The wall of hours shows every fixed deadline, with a row for each day and a tile for each hour.
3. **Go through the duties.** Each authority has its deadline in your time and in its own country's, the reports that follow, and a link to the text the deadline comes from.
4. **Follow the playbook.** There is one for ransomware, business email compromise, data breach and exposed cloud access keys. Each goes from the signs and the first hour to containment, eradication, recovery, the evidence to keep and the review.
5. **Write the notice.** The draft gathers the facts every notice needs, in both languages, and is addressed to the authorities this incident concerns. Where an authority has its own form, use that.
6. **Share it with the team.** Add the deadlines to a calendar with a reminder 15 minutes before each, print the incident sheet, or send the address of the page.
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

Each authority grades severity in its own way, so choose the grade your own classification gives. A critical incident takes the highest grade an authority defines. A duty that starts only at a higher grade is listed as not triggered, with the reason.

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

نجاب دليل الساعات الأولى من الحادثة السيبرانية في الخليج العربي، تذكر له أين تعمل وما قطاعك وما الذي حدث ومتى اكتشفته، فيعرض كل جهة يجب إبلاغها مرتبة بالأقرب موعدا، ومع كل منها الوقت الباقي ومصدر المهلة، ويغطي الكويت والسعودية والإمارات وقطر والبحرين وعمان.

### كيف تستخدمه

1. صف الحادثة، فاختر الدول والمناطق الحرة المالية والقطاع ونوع الحادثة ودرجة خطورتها ووقت اكتشافها.
2. انظر إلى الإبلاغ القادم وعداده في أعلى الصفحة، وتحته جدار الساعات وفيه صف لكل يوم ومربع لكل ساعة، والملون منها موعد إبلاغ.
3. راجع الواجبات، ولكل جهة مهلتها بتوقيتك وبتوقيت دولتها، والتقارير التي تليها، ورابط النص الذي أخذت منه.
4. اتبع دليل الاستجابة لبرمجيات الفدية أو اختراق البريد التجاري أو تسرب البيانات أو انكشاف مفاتيح الوصول السحابية، من الساعة الأولى إلى ما بعد الحادثة.
5. اكتب الإشعار من المسودة بالعربية والإنجليزية، وإن كان للجهة نموذجها فاستخدمه.
6. شارك فريقك بإضافة المواعيد إلى التقويم أو طباعة ورقة الحادثة أو إرسال رابط الصفحة.
7. تدرب قبل الحادثة بتمرين الطاولة، ففيه سيناريو لكل نوع ومستجدات بأوقاتها وأسئلة للنقاش.

لا حسابات ولا تتبع، واختياراتك محفوظة في متصفحك، أما رابط الصفحة ففيه الدول والقطاع ونوع الحادثة ودرجتها ووقتها حتى يرى فريقك العدادات نفسها، فلا ترسله إلا إلى من يعنيه الأمر، وليس فيه ما تكتبه في مسودة الإشعار.

### السجل

في السجل 23 واجبا، قرأنا 18 منها في النص الرسمي الذي نشرته الجهة، والخمسة الباقية أكدتها مصادر ثانوية مذكورة بأسمائها ولم نقرأ نصها الرسمي.

تجد الواجبات كلها بالعربية في الموقع تحت «سجل الواجبات»، ولم تدخله حتى الآن مهلة الإبلاغ عن الحوادث السيبرانية لدى مصرف قطر المركزي، ولا البنك المركزي العماني، ولا مجلس الأمن السيبراني في الإمارات، لأننا لم نقرأ قواعدها في مصدر رسمي أو موثوق.

### تنبيه

نجاب مرجع عملي ولا يغني عن الاستشارة القانونية، والمعتمد دائما هو النص الرسمي.

</div>

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

Najjab is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). In September 2026 the UAE central bank gave financial institutions four hours to report a serious event. The rule went into the register with its source, and from there into the book’s appendix of notification clocks. It adds:

- Who must be told in the six Gulf states and by when, which readers use in Exercise 4.3 (chapter 4, Laws, Regulations, and Standards)
- The duty to report a personal data breach in each country, and when the people affected must be told (chapter 10, Data Protection and Privacy Engineering)
- Response playbooks for four kinds of incident, from the first hour to the review (chapter 19, Security Operations, Threat Intelligence and Incident Response)
- Four tabletop exercises with timed developments and questions for the room (chapter 19, Security Operations, Threat Intelligence and Incident Response)

The [About page](https://najjab.3li.info/about/en/) shows where each of these lands in the book.

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

نجاب دليل الساعات الأولى من الحادثة السيبرانية في الخليج العربي، تعرف منه من تبلغ ومتى وما الذي تفعله قبل ذلك وبعده.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

في سبتمبر 2026 ألزم مصرف الإمارات العربية المتحدة المركزي المؤسسات المالية بالإبلاغ عن الأحداث الجسيمة خلال 4 ساعات، فدخلت المهلة السجل بمصدرها، ومنه انتقلت إلى ملحق مهل الإبلاغ في الكتاب الإنجليزي.

- واجبات الإبلاغ عن خرق البيانات الشخصية في كل دولة، ومتى يلزم إبلاغ أصحابها (الفصل 11، أمن البيانات والخصوصية)
- من يجب إبلاغه في دول الخليج العربي الست ومتى، وهو جدول الإبلاغ الذي يبنيه القارئ في تمارين الفصل (الفصل 15، الاستجابة للحوادث والتحقيق الرقمي)
- أدلة استجابة لأربعة أنواع من الحوادث، من الساعة الأولى إلى ما بعد الحادثة (الفصل 15، الاستجابة للحوادث والتحقيق الرقمي)
- أربعة تمارين طاولة بمستجداتها وأوقاتها وأسئلة نقاشها (الفصل 15، الاستجابة للحوادث والتحقيق الرقمي)

في [صفحة عن الأداة](https://najjab.3li.info/about/) موضع كل إضافة من فصول الكتاب.

<br clear="both">

</div>
<!-- /about -->

## License

MIT. Najjab is a practical reference and not legal advice, so always act on the official text. Sources and provenance are in [NOTICE.md](NOTICE.md), and the fonts are under the SIL Open Font License in `docs/fonts/OFL.txt`.
