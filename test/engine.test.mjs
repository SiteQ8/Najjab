import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../docs/assets/core.js';
import { bundle as b } from './helpers.mjs';

const at = '2026-10-04T08:00:00+03:00';
const plus = (h) => new Date(Date.parse(at) + h * 3600000).getTime();
const run = (input) => core.assess(b, { discovered: at, sector: 'general', severity: 'high', ...input });
const duty = (a, id) => a.duties.find((d) => d.id === id);

test('Kuwait bank, high ransomware: CBK in one hour, then updates every four hours and a closure report', () => {
  const a = run({ countries: ['KW'], sector: 'banking', type: 'ransomware' });
  assert.equal(a.duties[0].id, 'kw-cbk-incident');
  const d = duty(a, 'kw-cbk-incident');
  assert.equal(d.lead.due.getTime(), plus(1));
  assert.deepEqual(d.items.map((i) => i.stage), ['initial', 'update', 'closure']);
  assert.equal(d.items[1].every_hours, 4);
  assert.ok(duty(a, 'kw-ncsc-rs1'), 'NCSC duty applies to everyone');
});

test('a critical incident takes the highest grade an authority defines, and says so', () => {
  const d = duty(run({ countries: ['KW'], sector: 'banking', type: 'ransomware', severity: 'critical' }), 'kw-cbk-incident');
  assert.equal(d.lead.due.getTime(), plus(1));
  assert.equal(d.note.kind, 'top-tier');
});

test('grades below an authority threshold are listed as not triggered with the reason', () => {
  const q = duty(run({ countries: ['QA'], type: 'bec', severity: 'high' }), 'qa-ncsa-nia');
  assert.equal(q.lead, null);
  assert.match(core.noteText(b, q.note, 'ar'), /الحرجة/);
  const s = duty(run({ countries: ['SA'], sector: 'payments', type: 'cloud-key', severity: 'low' }), 'sa-sama-payments');
  assert.equal(s.lead, null);
  assert.equal(core.noteText(b, s.note, 'en'), 'Notice is required from medium severity upward.');
});

test('personal data adds the data protection duties, and a data breach always counts', () => {
  assert.equal(duty(run({ countries: ['SA'], type: 'ransomware' }), 'sa-sdaia-pdb'), undefined);
  assert.equal(duty(run({ countries: ['SA'], type: 'ransomware', personal: true }), 'sa-sdaia-pdb').lead.due.getTime(), plus(72));
  const a = run({ countries: ['KW', 'BH', 'OM', 'AE'], sector: 'telecom', type: 'data-breach' });
  assert.equal(duty(a, 'kw-citra-pdb').lead.due.getTime(), plus(24));
  assert.equal(duty(a, 'bh-pdpa').lead.condition, 'likely-rights');
  assert.equal(duty(a, 'ae-pdpl').lead.kind, 'by-regulation');
});

test('the CBK personal data duty follows the incident timeline of the same grade', () => {
  const a = run({ countries: ['KW'], sector: 'banking', type: 'data-breach', severity: 'medium' });
  const d = duty(a, 'kw-cbk-pdb');
  assert.equal(d.lead.due.getTime(), plus(4));
  assert.equal(d.lead.via, 'kw-cbk-incident');
});

test('sectors filter the regulators: SAMA banking rules do not reach a payments startup and back', () => {
  const pay = run({ countries: ['SA'], sector: 'payments', type: 'cloud-key', severity: 'medium' });
  assert.ok(duty(pay, 'sa-sama-payments'));
  assert.equal(duty(pay, 'sa-sama-csf'), undefined);
  const bank = run({ countries: ['SA'], sector: 'banking', type: 'cloud-key', severity: 'medium' });
  assert.ok(duty(bank, 'sa-sama-csf') && duty(bank, 'sa-sama-itgf'));
  assert.equal(duty(bank, 'sa-sama-payments'), undefined);
});

test('duties are ordered: immediate first, then by due time, open-ended last', () => {
  const a = run({ countries: ['KW', 'SA', 'QA'], sector: 'banking', type: 'data-breach', severity: 'medium' });
  const kinds = a.duties.filter((d) => d.lead).map((d) => d.lead.kind);
  assert.equal(kinds[0], 'immediate');
  const dues = a.duties.filter((d) => d.lead && d.lead.kind === 'deadline').map((d) => d.lead.due.getTime());
  assert.deepEqual(dues, [...dues].sort((x, y) => x - y));
  assert.equal(a.duties[a.duties.length - 1].lead, null, 'not triggered goes last');
});

test('Gulf central banks: Bahrain in one hour, the UAE in four with a 72 hour high-risk notice', () => {
  const a = run({ countries: ['BH', 'AE'], sector: 'banking', type: 'ransomware', severity: 'high' });
  const bh = duty(a, 'bh-cbb-banks');
  assert.equal(bh.lead.due.getTime(), plus(1));
  assert.deepEqual(bh.items.map((i) => i.stage), ['initial', 'preliminary', 'report']);
  const ae = duty(a, 'ae-cbuae-oprisk');
  assert.equal(ae.lead.due.getTime(), plus(4));
  assert.deepEqual(ae.items.map((i) => i.stage), ['initial', 'preliminary', 'high_risk', 'restored']);
  const medium = duty(run({ countries: ['AE'], sector: 'banking', type: 'ransomware', severity: 'medium' }), 'ae-cbuae-oprisk');
  assert.ok(!medium.items.some((i) => i.stage === 'high_risk'), 'the 72 hour notice starts at high');
  assert.equal(a.duties[0].id, 'bh-cbb-banks', 'soonest first');
});

test('the calendar file holds one event per timed deadline, in UTC, folded to 75 octets', () => {
  const input = { countries: ['KW', 'BH'], sector: 'banking', type: 'ransomware', severity: 'high', discovered: at };
  const cal = core.calendar(b, input, 'ar', new Date('2026-10-04T05:00:00Z'));
  assert.equal(cal.events, 4);
  assert.equal((cal.text.match(/BEGIN:VEVENT/g) || []).length, 4);
  assert.ok(cal.text.startsWith('BEGIN:VCALENDAR\r\n') && cal.text.endsWith('END:VCALENDAR\r\n'));
  assert.match(cal.text, /DTSTART:20261004T060000Z/);
  assert.match(cal.text, /TRIGGER:-PT15M/);
  for (const line of cal.text.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, `folded: ${line}`);
  const unfolded = cal.text.replace(/\r\n /g, '');
  assert.match(unfolded, /SUMMARY:بنك الكويت المركزي \| البلاغ الأول/);
  assert.equal(core.calendar(b, { countries: ['AE'], type: 'data-breach', discovered: at }, 'en').events, 0, 'no fixed time, no event');
  assert.equal(core.calendar(b, { countries: ['SA'], sector: 'payments', type: 'ransomware', severity: 'high', discovered: at }, 'en').events, 0, 'a notice due immediately is not a calendar event');
});

test('free zone duties appear only for the zones chosen, alongside the federal ones', () => {
  const base = { countries: ['AE', 'QA'], type: 'data-breach' };
  const none = run(base);
  assert.ok(!none.duties.some((d) => d.zone), 'no zone, no zone duties');
  assert.ok(duty(none, 'ae-pdpl') && duty(none, 'qa-pdppl'), 'federal and national duties stay');
  const a = run({ ...base, zones: ['difc', 'qfc'] });
  assert.equal(duty(a, 'ae-difc-dp').lead.kind, 'practicable');
  assert.equal(duty(a, 'qa-qfc-dp').lead.due.getTime(), plus(72));
  assert.equal(duty(a, 'ae-adgm-dp'), undefined);
  const orphan = run({ countries: ['KW'], type: 'data-breach', zones: ['adgm'] });
  assert.equal(duty(orphan, 'ae-adgm-dp'), undefined, 'a zone needs its country');
  assert.equal(core.itemText(b, duty(a, 'ae-difc-dp').items[1], 'ar'), 'في أقرب وقت ممكن إذا كان الخطر على أصحاب البيانات كبيرا');
});

test('Arabic counts agree with the number', () => {
  assert.equal(core.span(1, 'hour', 'ar'), 'ساعة');
  assert.equal(core.span(2, 'hour', 'ar'), 'ساعتين');
  assert.equal(core.span(4, 'hour', 'ar'), '4 ساعات');
  assert.equal(core.span(24, 'hour', 'ar'), '24 ساعة');
  assert.equal(core.span(5, 'day', 'ar'), '5 أيام');
  assert.equal(core.span(11, 'day', 'ar'), '11 يوما');
  assert.equal(core.span(100, 'day', 'ar'), '100 يوم');
  assert.equal(core.span(104, 'day', 'ar'), '104 أيام');
  assert.equal(core.span(3, 'notice', 'ar'), '3 بلاغات');
  assert.equal(core.span(2, 'authority', 'ar'), 'جهتين');
  assert.equal(core.span(3, 'authority', 'ar'), '3 جهات');
  assert.equal(core.span(18, 'authority', 'ar'), '18 جهة');
  assert.equal(core.span(1, 'authority', 'en'), '1 authority');
  assert.equal(core.span(2, 'authority', 'en'), '2 authorities');
  assert.equal(core.span(1, 'hour', 'en'), '1 hour');
  assert.equal(core.span(72, 'hour', 'en'), '72 hours');
});

test('the count names authorities, each one once, and leaves out those the grade does not reach', () => {
  const two = run({ countries: ['KW'], sector: 'banking', type: 'ransomware' });
  assert.equal(core.toNotify(b, two, 'ar'), 'عليك إبلاغ جهتين');
  assert.equal(core.toNotify(b, two, 'en'), 'You have 2 authorities to notify');
  const breach = run({ countries: ['KW'], sector: 'banking', type: 'data-breach' });
  assert.equal(breach.duties.filter((d) => d.lead && d.authority === 'cbk').length, 2, 'the Central Bank stands behind two rules');
  assert.equal(core.toNotify(b, breach, 'ar'), 'عليك إبلاغ جهتين');
  assert.equal(core.toNotify(b, run({ countries: ['KW'], type: 'ransomware' }), 'ar'), 'عليك إبلاغ جهة واحدة');
  assert.equal(core.toNotify(b, run({ countries: ['QA'], type: 'bec', severity: 'low' }), 'ar'), '', 'nobody to notify, no line');
});

test('a threshold for one more notice does not read as a threshold for the first', () => {
  const ae = duty(run({ countries: ['AE'], sector: 'banking', type: 'ransomware', severity: 'medium' }), 'ae-cbuae-oprisk');
  assert.equal(ae.lead.due.getTime(), plus(4), 'the four hour notice applies at every grade');
  assert.equal(core.noteText(b, ae.note, 'en'), 'One more notice is required from high severity upward.');
});

test('a name says its country when the incident reaches more than one and the name leaves it out', () => {
  assert.equal(core.nameOf(b, 'kw-ncsc', 'ar', ['KW']), 'المركز الوطني للأمن السيبراني');
  assert.equal(core.nameOf(b, 'kw-ncsc', 'ar', ['KW', 'BH']), 'المركز الوطني للأمن السيبراني في الكويت');
  assert.equal(core.nameOf(b, 'bh-ncsc', 'en', ['KW', 'BH']), 'National Cyber Security Center in Bahrain');
  assert.equal(core.nameOf(b, 'cbk', 'ar', ['KW', 'BH']), 'بنك الكويت المركزي');
  const notice = core.draftNotice(b, { countries: ['KW', 'BH'], sector: 'government', type: 'ransomware', severity: 'high', discovered: at }, {}, 'ar');
  assert.match(notice, /المركز الوطني للأمن السيبراني في الكويت والمركز الوطني للأمن السيبراني في البحرين|المركز الوطني للأمن السيبراني في البحرين والمركز الوطني للأمن السيبراني في الكويت/);
});

test('deadlines gone by are counted in words that agree with the number', () => {
  assert.deepEqual([1, 2, 3, 10, 11, 103].map((n) => core.passedText(n, 'ar')), ['فات موعد واحد', 'فات موعدان', 'فاتت 3 مواعيد', 'فاتت 10 مواعيد', 'فات 11 موعدا', 'فاتت 103 مواعيد']);
  assert.deepEqual([1, 4].map((n) => core.passedText(n, 'en')), ['1 deadline has passed', '4 deadlines have passed']);
});

test('times are written without locale commas and the countdown passes 24 hours', () => {
  const s = core.when(new Date(at), 'ar', 'Asia/Kuwait');
  assert.ok(!/[،,]/.test(s), s);
  assert.match(s, /08:00$/);
  assert.equal(core.clock(72 * 3600000), '72:00:00');
  assert.equal(core.clock(-61000), '00:01:01');
});

test('the notice draft is addressed to the triggered authorities in either language', () => {
  const input = { countries: ['KW', 'QA'], sector: 'banking', type: 'ransomware', severity: 'critical', discovered: at };
  const ar = core.draftNotice(b, input, { organization: 'Example Co' }, 'ar');
  assert.match(ar, /بنك الكويت المركزي/);
  assert.match(ar, /الوكالة الوطنية للأمن السيبراني/);
  assert.match(ar, /Example Co/);
  const en = core.draftNotice(b, input, {}, 'en');
  assert.match(en, /Central Bank of Kuwait/);
  assert.match(en, /Not stated yet/);
});

test('bad input fails with a clear message', () => {
  assert.throws(() => run({ countries: ['KW'], type: 'meteor' }), /Unknown incident type/);
  assert.throws(() => core.assess(b, { countries: ['KW'], type: 'bec', discovered: 'soon' }), /not a valid date/);
});

test('the route places fixed-time deadlines on a log road and leaves notices due immediately off it', () => {
  const a = run({ countries: ['SA', 'BH'], sector: 'banking', type: 'data-breach', personal: true });
  const r = core.route(a);
  assert.ok(r.stations.length > 0);
  assert.ok(r.stations.every((s) => s.items.length && s.x >= 0 && s.x <= 1), 'every station sits on the road');
  assert.equal(r.stations.at(-1).x, 1, 'the last deadline ends the road');
  assert.ok(r.stations.every((s, i) => i === 0 || s.due > r.stations[i - 1].due), 'stations run in time order, one per moment');
  const immediate = a.duties.flatMap((d) => d.items).filter((i) => i.kind === 'immediate');
  assert.ok(immediate.length, 'SAMA has notices due immediately');
  assert.ok(r.stations.every((s) => s.hours > 0), 'nothing sits on the moment of discovery');
  assert.equal(core.routeAt(0, 240), 0);
  assert.equal(core.routeAt(240, 240), 1);
  assert.ok(core.routeAt(1, 240) > 1 / 240, 'the first hour gets more road than a straight line would give it');
});

test('the next deadline skips notices due immediately, and only fixed times count as passed', () => {
  const a = run({ countries: ['SA', 'BH'], sector: 'banking', type: 'data-breach', personal: true });
  const forty = core.nextDue(a, plus(40 / 60));
  assert.equal(forty.passed, 0, 'forty minutes in, no fixed deadline has passed yet');
  assert.equal(forty.next.item.kind, 'deadline');
  assert.equal(forty.next.item.due.getTime(), plus(1), 'the Bahrain call within the hour leads');
  const later = core.nextDue(a, plus(3));
  assert.ok(later.passed >= 2, 'the one hour call and the two hour report have passed');
  assert.ok(later.next.item.due.getTime() > plus(3));
  const end = core.nextDue(a, plus(24 * 400));
  assert.equal(end.next, null);
  assert.equal(core.urgency(-1), 'over');
  assert.equal(core.urgency(30 * 60000), 'now');
  assert.equal(core.urgency(5 * 3600000), 'soon');
  assert.equal(core.urgency(7 * 3600000), 'later');
});

test('the days hold every fixed deadline on its local day, fold empty days into gaps and keep the present day', () => {
  const a = run({ countries: ['KW', 'BH'], sector: 'banking', type: 'data-breach', personal: true });
  const stations = core.route(a).stations;
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const w = core.days(a, plus(40 / 60));
  const first = w.rows[0];
  const last = w.rows.at(-1);
  assert.equal(first.kind, 'day');
  assert.equal(first.date.getTime(), day(a.discovered), 'the first line is the day of discovery');
  assert.equal(last.kind, 'day');
  assert.equal(last.date.getTime(), day(stations.at(-1).due), 'and the last one the day of the last deadline');
  const laid = w.rows.filter((r) => r.kind === 'day').flatMap((r) => r.stations.map((s) => ({ s, row: r.date.getTime() })));
  assert.equal(laid.length, stations.length, 'every station is laid once');
  assert.ok(laid.every(({ s, row }) => day(s.due) === row), 'each on its own day');
  const gaps = w.rows.filter((r) => r.kind === 'gap');
  assert.ok(gaps.length >= 1, 'the ten day report leaves empty days to fold');
  assert.ok(gaps.every((g) => g.days >= 2), 'a single empty day keeps its row');
  assert.ok(w.rows.every((r, i) => i === 0 || r.kind === 'day' || w.rows[i - 1].kind === 'day'), 'two gaps never touch');
  const covered = w.rows.reduce((n, r) => n + (r.kind === 'gap' ? r.days : 1), 0);
  assert.equal(covered, Math.round((last.date - first.date) / 864e5) + 1, 'no day is lost between the first and the last');
  const fifth = core.days(a, plus(5 * 24));
  assert.ok(fifth.rows.some((r) => r.kind === 'day' && r.date.getTime() === day(new Date(plus(5 * 24)))), 'the present day keeps its own row');
  assert.deepEqual(core.days(run({ countries: ['SA'], sector: 'payments', type: 'ransomware' })).rows, [], 'no fixed time, no lines');
});
