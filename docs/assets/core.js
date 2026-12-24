// Najjab engine, shared by the site and the MCP server.
// Pure functions over the data bundle: no DOM, no network, no dependencies.

export const SCHEMA = 'najjab/1';
export const RANK = { low: 1, medium: 2, high: 3, critical: 4 };
const HOUR = 3600000;
const ORDER = { immediate: 0, deadline: 1, promptly: 2, practicable: 2, 'undue-delay': 3, 'by-regulation': 4, 'no-fixed': 5, cadence: 6, event: 7 };

export const tr = (pair, lang) => (pair ? (lang === 'ar' ? pair.ar : pair.en) : '');
export const fill = (template, vars = {}) => String(template).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
export const ui = (bundle, key, lang, vars) => fill(tr(bundle.ui[key], lang), vars);

export function toDate(value) {
  const d = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(d.getTime())) throw new RangeError(`"${value}" is not a valid date and time`);
  return d;
}

export function triggersFor(bundle, type, personal) {
  const t = bundle.incident_types[type];
  if (!t) throw new RangeError(`Unknown incident type "${type}". Use one of: ${Object.keys(bundle.incident_types).join(', ')}`);
  const set = new Set(t.triggers);
  if (personal) set.add('personal-data-breach');
  return [...set];
}

const sectorOk = (ob, sector) => ob.sectors.includes('all') || ob.sectors.includes(sector);
const lowest = (grades) => grades.reduce((a, b) => (RANK[a] <= RANK[b] ? a : b));
const highest = (grades) => grades.reduce((a, b) => (RANK[a] >= RANK[b] ? a : b));

// The deadline rows of one duty that apply at a severity grade, with a note when the grade changes the answer.
export function rowsAt(ob, severity) {
  const rank = RANK[severity] || 0;
  const graded = ob.deadlines.filter((d) => d.severity);
  const thresholds = ob.deadlines.filter((d) => d.min_severity);
  const plain = ob.deadlines.filter((d) => !d.severity && !d.min_severity);
  let rows = [];
  let note = null;
  if (graded.length) {
    const grades = [...new Set(graded.map((d) => d.severity))];
    const top = highest(grades);
    const exact = graded.filter((d) => d.severity === severity);
    if (exact.length) rows = exact;
    else if (rank > RANK[top]) { rows = graded.filter((d) => d.severity === top); note = { kind: 'top-tier' }; }
    else note = { kind: 'only', grades: grades.sort((a, b) => RANK[a] - RANK[b]) };
  }
  const passing = thresholds.filter((d) => rank >= RANK[d.min_severity]);
  if (thresholds.length && !passing.length && !rows.length) note = { kind: plain.length ? 'more-from' : 'from', grade: lowest(thresholds.map((d) => d.min_severity)) };
  return { rows: [...rows, ...passing, ...plain], note };
}

function resolve(bundle, ob, row, discovered, severity) {
  if (row.rule === 'as-incident') {
    const ref = bundle.obligations.find((o) => o.id === row.ref_obligation);
    const initial = ref ? rowsAt(ref, severity).rows.filter((r) => r.stage === 'initial') : [];
    if (!initial.length) return [{ stage: row.stage, kind: 'promptly', via: ref ? ref.id : null }];
    return initial.flatMap((r) => resolve(bundle, ref, r, discovered, severity)).map((i) => ({ ...i, stage: row.stage, via: ref.id }));
  }
  const base = { stage: row.stage };
  if (row.from) base.from = row.from;
  if (row.condition) base.condition = row.condition;
  if (typeof row.hours === 'number') return [{ ...base, kind: 'deadline', hours: row.hours, due: new Date(discovered.getTime() + row.hours * HOUR) }];
  if (typeof row.days === 'number') return [{ ...base, kind: 'deadline', days: row.days, due: new Date(discovered.getTime() + row.days * 24 * HOUR) }];
  if (row.rule === 'immediately') return [{ ...base, kind: 'immediate', due: new Date(discovered.getTime()) }];
  if (row.rule === 'promptly') return [{ ...base, kind: 'promptly' }];
  if (row.rule === 'as-soon-as-practicable') return [{ ...base, kind: 'practicable' }];
  if (row.rule === 'no-fixed-period') return [{ ...base, kind: 'no-fixed' }];
  if (row.rule === 'by-regulation') return [{ ...base, kind: 'by-regulation' }];
  if (row.rule === 'without-undue-delay') return [{ ...base, kind: 'undue-delay' }];
  if (row.every_hours) return [{ ...base, kind: 'cadence', every_hours: row.every_hours }];
  if (row.every) return [{ ...base, kind: 'cadence', every: row.every }];
  if (row.when) return [{ ...base, kind: 'event', when: row.when }];
  throw new Error(`Unreadable deadline in ${ob.id}`);
}

function compare(a, b) {
  if (!a.lead !== !b.lead) return a.lead ? -1 : 1;
  if (!a.lead) return a.id.localeCompare(b.id);
  const oa = ORDER[a.lead.kind];
  const ob = ORDER[b.lead.kind];
  if (oa !== ob) return oa - ob;
  if (a.lead.due && b.lead.due && a.lead.due.getTime() !== b.lead.due.getTime()) return a.lead.due - b.lead.due;
  return a.id.localeCompare(b.id);
}

// Every notification duty an incident triggers, soonest first.
export function assess(bundle, input) {
  const countries = (input.countries || []).filter((c) => bundle.countries[c]);
  const zones = (input.zones || []).filter((z) => bundle.zones[z] && countries.includes(bundle.zones[z].country));
  const sector = bundle.sectors[input.sector] ? input.sector : 'general';
  const severity = bundle.severities[input.severity] ? input.severity : 'high';
  const discovered = toDate(input.discovered);
  const personal = Boolean(input.personal) || bundle.incident_types[input.type]?.triggers.includes('personal-data-breach') || false;
  const triggers = triggersFor(bundle, input.type, personal);
  const duties = [];
  for (const ob of bundle.obligations) {
    if (!countries.includes(ob.country) || !triggers.includes(ob.trigger) || !sectorOk(ob, sector)) continue;
    if (ob.zone && !zones.includes(ob.zone)) continue;
    const { rows, note } = rowsAt(ob, severity);
    const items = rows.flatMap((r) => resolve(bundle, ob, r, discovered, severity));
    const first = (i) => (i.stage === 'initial' ? 0 : 1);
    const at = (i) => (i.due ? i.due.getTime() : Number.MAX_SAFE_INTEGER);
    items.sort((x, y) => first(x) - first(y) || at(x) - at(y));
    const lead = items.find((i) => i.stage === 'initial') || items[0] || null;
    duties.push({ id: ob.id, country: ob.country, zone: ob.zone || null, authority: ob.authority, trigger: ob.trigger, verification: ob.verification, note, lead, items });
  }
  duties.sort(compare);
  return { discovered, countries, zones, sector, severity, type: input.type, personal, triggers, duties };
}

// Arabic counts agree with the number: 1 and 2 have their own forms, 3 to 10 take the plural, 11 to 99 the singular
// with an alef, and round hundreds the plain singular. Above a hundred the last two digits decide.
const COUNTED = {
  hour: ['ساعة', 'ساعتين', 'ساعات', 'ساعة', 'ساعة'],
  day: ['يوم', 'يومين', 'أيام', 'يوما', 'يوم'],
  notice: ['بلاغ واحد', 'بلاغان', 'بلاغات', 'بلاغا', 'بلاغ'],
  deadline: ['موعد واحد', 'موعدان', 'مواعيد', 'موعدا', 'موعد'],
  rule: ['قاعدة واحدة', 'قاعدتان', 'قواعد', 'قاعدة', 'قاعدة'],
  authority: ['جهة واحدة', 'جهتين', 'جهات', 'جهة', 'جهة'],
};
const PLURAL = { authority: 'authorities' };
export function span(n, unit, lang) {
  if (lang !== 'ar') return `${n} ${n === 1 ? unit : PLURAL[unit] || `${unit}s`}`;
  const [one, two, few, many, hundred] = COUNTED[unit];
  if (n === 1) return one;
  if (n === 2) return two;
  const r = n % 100;
  if (r >= 3 && r <= 10) return `${n} ${few}`;
  return `${n} ${r > 10 ? many : hundred}`;
}

// An authority's name inside a sentence. Two countries can share a name (the National Cyber Security Center of Kuwait and of
// Bahrain), so when the incident reaches more than one country a name that does not say its own is followed by it.
const SAYS = { KW: /الكويت|Kuwait/, SA: /السعودي|Saudi/, AE: /الإمارات|دبي|أبوظبي|UAE|DIFC|ADGM/, QA: /قطر|Qatar|QFC/, BH: /البحرين|Bahrain/, OM: /عمان|Oman/ };
export function nameOf(bundle, id, lang, countries = []) {
  const authority = bundle.authorities[id];
  const name = tr(authority, lang);
  if (countries.length < 2 || SAYS[authority.country].test(name)) return name;
  return `${name} ${lang === 'ar' ? 'في' : 'in'} ${tr(bundle.countries[authority.country], lang)}`;
}

// How many authorities the incident has to be reported to. One authority can stand behind several rules, so it is counted once.
export function toNotify(bundle, a, lang) {
  const n = new Set(a.duties.filter((d) => d.lead).map((d) => d.authority)).size;
  return n ? ui(bundle, 'to_notify', lang, { who: span(n, 'authority', lang) }) : '';
}

// How many deadlines have gone by. The Arabic verb is feminine before three to ten of them.
export function passedText(n, lang) {
  if (lang !== 'ar') return `${span(n, 'deadline', lang)} ${n === 1 ? 'has' : 'have'} passed`;
  const r = n % 100;
  return `${r >= 3 && r <= 10 ? 'فاتت' : 'فات'} ${span(n, 'deadline', lang)}`;
}

// What a resolved item asks for, in words.
export function itemText(bundle, item, lang) {
  let text;
  switch (item.kind) {
    case 'deadline': {
      const amount = item.hours !== undefined ? span(item.hours, 'hour', lang) : span(item.days, 'day', lang);
      text = lang === 'ar' ? `خلال ${amount}` : `Within ${amount}`;
      if (item.from) text += ` ${ui(bundle, `from_${item.from}`, lang)}`;
      break;
    }
    case 'immediate': text = ui(bundle, 'rule_immediately', lang); break;
    case 'promptly': text = ui(bundle, item.via ? 'via_incident' : 'rule_promptly', lang); break;
    case 'practicable': text = ui(bundle, 'rule_practicable', lang); break;
    case 'no-fixed': text = ui(bundle, 'rule_no_fixed', lang); break;
    case 'by-regulation': text = ui(bundle, 'rule_by_regulation', lang); break;
    case 'undue-delay': text = ui(bundle, 'rule_undue_delay', lang); break;
    case 'cadence':
      text = item.every === 'daily' ? ui(bundle, 'every_daily', lang) : (lang === 'ar' ? `كل ${span(item.every_hours, 'hour', lang)}` : `Every ${span(item.every_hours, 'hour', lang)}`);
      break;
    case 'event': text = ui(bundle, `when_${item.when}`, lang); break;
    default: text = '';
  }
  if (item.condition) text += ` ${ui(bundle, `cond_${item.condition}`, lang)}`;
  return text;
}

export const stageText = (bundle, stage, lang) => ui(bundle, `stage_${stage}`, lang);

export function noteText(bundle, note, lang) {
  if (!note) return '';
  if (note.kind === 'top-tier') return ui(bundle, 'note_top_tier', lang);
  if (note.kind === 'only') {
    const grades = lang === 'ar'
      ? note.grades.map((g) => `ال${bundle.severities[g].ar}`).join(' و')
      : note.grades.map((g) => bundle.severities[g].en.toLowerCase()).join(' and ');
    return ui(bundle, 'note_only', lang, { grades });
  }
  if (note.kind === 'from' || note.kind === 'more-from') {
    const grade = lang === 'ar' ? bundle.severities[note.grade].ar : bundle.severities[note.grade].en.toLowerCase();
    return ui(bundle, note.kind === 'from' ? 'note_from' : 'note_more_from', lang, { grade });
  }
  return '';
}

// The route: every timed deadline as a station on one road from discovery. Duties due at the same moment share a station.
// Positions run on a log scale so an hour and ten days both read on one line; x is 0 at discovery and 1 at the last station.
export const routeAt = (hours, span) => (span > 0 ? Math.min(1, Math.max(0, Math.log1p(Math.max(0, hours)) / Math.log1p(span))) : 0);

export function route(a) {
  const start = a.discovered.getTime();
  const byTime = new Map();
  for (const d of a.duties) {
    for (const item of d.items) {
      if (item.kind !== 'deadline') continue;
      const at = item.due.getTime();
      if (!byTime.has(at)) byTime.set(at, { due: item.due, hours: (at - start) / HOUR, items: [] });
      byTime.get(at).items.push({ id: d.id, authority: d.authority, stage: item.stage });
    }
  }
  const stations = [...byTime.values()].sort((x, y) => x.due - y.due);
  const span = stations.length ? Math.max(...stations.map((s) => s.hours)) : 0;
  for (const s of stations) s.x = routeAt(s.hours, span);
  return { span, stations };
}

// The days on the line of hours: the fixed-time deadlines laid out by local day, one row a day from the day of discovery to the day of the
// last deadline, each row holding its stations. A run of two or more days with nothing due folds into one gap, and the day
// holding `now` keeps its own row until the last deadline, so the present moment always has a place.
const dayOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayAfter = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

export function days(a, now = Date.now()) {
  const { stations } = route(a);
  if (!stations.length) return { rows: [] };
  const first = dayOf(a.discovered);
  const last = dayOf(stations[stations.length - 1].due);
  const today = dayOf(new Date(now)).getTime();
  const due = new Map();
  for (const s of stations) {
    const k = dayOf(s.due).getTime();
    if (!due.has(k)) due.set(k, []);
    due.get(k).push(s);
  }
  const rows = [];
  let run = [];
  const flush = () => {
    if (run.length === 1) rows.push({ kind: 'day', date: run[0], stations: [] });
    else if (run.length > 1) rows.push({ kind: 'gap', from: run[0], to: run[run.length - 1], days: run.length });
    run = [];
  };
  for (let d = first; d <= last; d = dayAfter(d)) {
    const k = d.getTime();
    if (due.has(k) || k === first.getTime() || k === today) {
      flush();
      rows.push({ kind: 'day', date: d, stations: due.get(k) || [] });
    } else run.push(d);
  }
  flush();
  return { rows };
}

// The next deadline still ahead, and how many have already passed, at a given moment.
// A notice due immediately has no moment of its own to pass, so it is neither next nor passed: its slip leads instead.
export function nextDue(a, now = Date.now()) {
  let next = null;
  let passed = 0;
  for (const d of a.duties) {
    for (const item of d.items) {
      if (item.kind !== 'deadline') continue;
      const at = item.due.getTime();
      if (at < now) { passed += 1; continue; }
      if (!next || at < next.item.due.getTime()) next = { duty: d, item };
    }
  }
  return { next, passed };
}

// Urgency of a moment still to come or already gone: past it, inside the hour, inside six hours, or later.
export function urgency(ms) {
  if (ms < 0) return 'over';
  if (ms < HOUR) return 'now';
  if (ms < 6 * HOUR) return 'soon';
  return 'later';
}

// Countdown text: hours can run past 24, as the deadlines do.
export function clock(ms) {
  const s = Math.floor(Math.abs(ms) / 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

// Day, date and 24 hour time, assembled from parts so no locale punctuation slips into the text.
export function when(date, lang, timeZone) {
  const opts = { weekday: lang === 'ar' ? 'long' : 'short', day: 'numeric', month: lang === 'ar' ? 'long' : 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
  if (timeZone) opts.timeZone = timeZone;
  const parts = Object.fromEntries(new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', opts).formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.hour}:${parts.minute}`;
}

export function sourceLine(bundle, ob, lang) {
  const parts = [tr(ob.source.title, lang), tr(ob.source.ref, lang)];
  if (ob.source.gazette) parts.push(tr(ob.source.gazette, lang));
  return parts.filter(Boolean).join(lang === 'ar' ? '، ' : ', ');
}

export const obligation = (bundle, id) => bundle.obligations.find((o) => o.id === id) || null;

export function playbook(bundle, type, lang) {
  const book = bundle.playbooks[type];
  if (!book) throw new RangeError(`Unknown incident type "${type}". Use one of: ${Object.keys(bundle.playbooks).join(', ')}`);
  return {
    type,
    title: tr(bundle.incident_types[type], lang),
    phases: bundle.phases.map((ph) => ({ id: ph, title: ui(bundle, `phase_${ph}`, lang), steps: book[ph].map((s) => tr(s, lang)) })),
  };
}

export function exercise(bundle, type, lang) {
  const ex = bundle.tabletop[type];
  if (!ex) throw new RangeError(`Unknown incident type "${type}". Use one of: ${Object.keys(bundle.tabletop).join(', ')}`);
  return {
    type,
    title: tr(bundle.incident_types[type], lang),
    setup: tr(ex.setup, lang),
    countries: ex.countries,
    sector: ex.sector,
    injects: ex.injects.map((i) => ({ at: i.at, text: tr(i.text, lang) })),
    questions: ex.questions.map((q) => tr(q, lang)),
  };
}

// A plain notice that gathers the facts every regulator asks for first.
export function draftNotice(bundle, input, fields = {}, lang = 'en') {
  const a = assess(bundle, input);
  const L = (k) => ui(bundle, k, lang);
  const val = (v) => (v !== undefined && v !== null && String(v).trim()) || L('not_stated');
  const to = [...new Set(a.duties.filter((d) => d.lead).map((d) => nameOf(bundle, d.authority, lang, a.countries)))];
  const first = bundle.countries[a.countries[0]];
  const time = first ? ui(bundle, 'due_country', lang, { time: when(a.discovered, lang, first.tz), country: tr(first, lang) }) : when(a.discovered, lang);
  const lines = [
    L('n_subject'),
    '',
    `${L('n_to')}: ${to.length ? to.join(lang === 'ar' ? ' و' : ', ') : L('not_stated')}`,
    `${L('n_org')}: ${val(fields.organization)}`,
    `${L('n_contact')}: ${val(fields.contact)}`,
    `${L('n_time')}: ${time}`,
    `${L('n_type')}: ${tr(bundle.incident_types[a.type], lang)}`,
    `${L('n_severity')}: ${tr(bundle.severities[a.severity], lang)}`,
    `${L('n_systems')}: ${val(fields.systems)}`,
    `${L('n_personal')}: ${a.personal ? L('yes') : L('no')}`,
  ];
  if (a.personal) lines.push(`${L('n_records')}: ${val(fields.records)}`);
  lines.push(`${L('n_summary')}: ${val(fields.summary)}`, `${L('n_actions')}: ${val(fields.actions)}`, `${L('n_next')}: ${val(fields.next_update)}`);
  return lines.join('\n');
}

// Calendar file (RFC 5545) with one event per timed deadline and a reminder 15 minutes before it.
const icsTime = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > limit) { out.push(cur); cur = ch; bytes = b; limit = 74; } else { cur += ch; bytes += b; }
  }
  out.push(cur);
  return out.join('\r\n ');
}

export function calendar(bundle, input, lang = 'en', now = new Date()) {
  const a = assess(bundle, input);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Najjab//Incident deadlines//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(ui(bundle, 'cal_name', lang))}`];
  let events = 0;
  for (const d of a.duties) {
    const ob = obligation(bundle, d.id);
    d.items.forEach((item, n) => {
      if (item.kind !== 'deadline') return;
      events += 1;
      const summary = `${nameOf(bundle, d.authority, lang, a.countries)} | ${stageText(bundle, item.stage, lang)}`;
      const details = [itemText(bundle, item, lang), sourceLine(bundle, ob, lang), ui(bundle, 'disclaimer', lang)].join('\n');
      lines.push('BEGIN:VEVENT', `UID:${d.id}-${item.stage}-${n}-${icsTime(a.discovered)}@${bundle.project.domain}`, `DTSTAMP:${icsTime(now)}`,
        `DTSTART:${icsTime(item.due)}`, `DTEND:${icsTime(new Date(item.due.getTime() + 15 * 60000))}`,
        `SUMMARY:${icsText(summary)}`, `DESCRIPTION:${icsText(details)}`);
      if (ob.source.url) lines.push(`URL:${ob.source.url}`);
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(summary)}`, 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT');
    });
  }
  lines.push('END:VCALENDAR');
  return { events, text: lines.map(fold).join('\r\n') + '\r\n' };
}
