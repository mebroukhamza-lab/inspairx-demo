// Generates every page in Arabic and French. No dependencies: node build.mjs
import { writeFileSync, readFileSync } from 'node:fs';
import * as home from './content.mjs';
import * as inner from './pages.mjs';
const SITE = 'https://inspairx-test.vercel.app';
const EVENT_START = '2027-01-04T20:45:00+01:00', EVENT_END = '2027-01-30T12:46:00+01:00';
const LINKEDIN = 'https://www.linkedin.com/in/ayoubaitelmaalem';
const here = new URL('.', import.meta.url);
let lang = 'ar';
// Every internal link stays in this site and in the current language.
const file = key => key === 'home' ? (lang === 'ar' ? 'index.html' : 'fr.html') : (lang === 'ar' ? '' : 'fr-') + key + '.html';
const url = p => { if (/^(http|#)/.test(p)) return p; const [, key, rest] = p.match(/^\/([a-z0-9]*)(.*)$/); return file(key || 'home') + rest; };

// Intrinsic size, read from the WebP header, so images never shift the layout.
const size = n => { const b = readFileSync(new URL(`assets/img/${n}.webp`, here)); const t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; };
const img = (n, alt, eager) => { const [w, h] = size(n); return `<img src="assets/img/${n}.webp" alt="${alt}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`; };

const svg = (d, c = '') => `<svg class="icon ${c}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { x: svg('<path d="m6 6 12 12M18 6 6 18"/>'), back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 'flip'), arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 'flip'), out: svg('<path d="M7 17 17 7M8 7h9v9"/>', 'flip'), check: svg('<path d="m5 12 5 5 9-10"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 'i-open') + svg('<path d="m6 6 12 12M18 6 6 18"/>', 'i-close'),
  theme: svg('<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>', 'i-moon') + svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>', 'i-sun') };
const head = (s, id) => `<div class="head"><h2 id="${id}">${s.h}</h2>${s.p ? `<p>${s.p}</p>` : ''}</div>`;


const sections = {
  hero: (t, u, x) => `<section class="hero">
  <div class="hero-text"><p class="motto" lang="en" dir="ltr">Be the future you want</p><h1>${t.hero.h}</h1><p class="lead">${t.hero.p}</p>
    <div class="actions"><a class="btn btn-light" href="${url('/join')}">${u.join}</a><a class="btn btn-ghost" href="${url('/events')}">${t.hero.second}</a></div></div>
  <div class="hero-photo">${img('meeting-1', t.hero.alt, true)}</div>
</section>
<aside class="next" data-until="${EVENT_END}" aria-label="${t.event.label}"><a class="wrap" href="${url('/spark2impact')}"><span class="next-label">${t.event.label}</span><b>${t.event.name}</b><span>${t.event.when}</span><span class="next-where">${t.event.where}</span><span class="status">${t.event.open}</span>${countdown(x)}<span class="go">${t.event.cta} ${I.arrow}</span></a></aside>`,
  about: (t, u, x) => `<section class="band wrap" aria-labelledby="about">
  <div class="split"><h2 id="about">${t.about.h}</h2><p class="big">${t.about.p}</p></div>
  <ul class="cols three">${t.about.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
  <div class="vm">${t.about.vm.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
</section>`,
  life: (t, u, x) => `<section class="band wrap" aria-labelledby="life">${head(t.life, 'life')}
  <ul class="mosaic">${t.life.items.map(([n, c]) => `<li><a class="shot" href="assets/img/${n}.webp"><figure>${img(n, '')}<figcaption>${c}</figcaption></figure></a></li>`).join('')}</ul>
</section>`,
  paths: (t, u, x) => `<section class="band sand" aria-labelledby="paths"><div class="wrap">${head(t.paths, 'paths')}
  <div class="tabs" role="tablist" aria-labelledby="paths">${t.paths.items.map((p, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${p[0]}</button>`).join('')}</div>
  ${t.paths.items.map((p, i) => `<div class="panel" role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}"${i ? ' data-off' : ''}><div class="panel-photo">${img(p[4], p[5])}</div><div class="panel-text"><p class="who">${p[0]}</p><h3>${p[1]}</h3><p>${p[2]}</p><h4>${u.programmes}</h4><ul>${p[3].map(n => `<li><bdi>${n}</bdi></li>`).join('')}</ul><a class="more" href="${url('/programs?profile=' + i)}">${u.all} ${I.arrow}</a></div></div>`).join('\n  ')}
</div></section>`,
  eco: (t, u, x) => `<section class="band wrap split" aria-labelledby="eco"><div class="stick">${head(t.eco, 'eco')}</div>
  <ul class="rows">${t.eco.items.map(([a, b, h]) => { const c = `<b><bdi>${a}</bdi></b><span>${b}</span>`; return `<li>${h ? `<a href="${h}" rel="noopener">${c}${I.out}</a>` : `<div>${c}</div>`}</li>`; }).join('')}</ul>
</section>`,
  build: (t, u, x) => `<section class="band wrap split flush" aria-labelledby="build"><h2 id="build">${t.build.h}</h2>
  <ul class="links">${t.build.items.map(([a, k]) => `<li><a href="${url('/ecosystem#pillar-' + k)}">${a}${I.arrow}</a></li>`).join('')}</ul>
</section>`,
  values: (t, u, x) => `<section class="band wrap" aria-labelledby="values">${head(t.values, 'values')}
  <ul class="cols five">${t.values.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
</section>`,
  journey: (t, u, x) => `<section class="band plum" aria-labelledby="journey"><div class="wrap">${head(t.journey, 'journey')}
  <ol class="stairs">${t.journey.items.map(([a, b, c], i) => `<li style="--i:${i}"><span class="n">${i + 1}</span>${i === 7 ? '<img class="star" src="assets/img/mark-cream.png" alt="" width="50" height="60" loading="lazy">' : ''}<h3>${a}</h3><p><span>${b}</span> <span>${c}</span></p></li>`).join('')}</ol>
</div></section>`,
  flag: (t, u, x) => `<section class="band wrap" aria-labelledby="flag">${head(t.flag, 'flag')}
  ${flags(t, x)}
</section>`,
  train: (t, u, x) => `<section class="band wrap flush" aria-labelledby="train">${head(t.train, 'train')}
  <ul class="cols three">${t.train.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
</section>`,
  founder: (t, u, x) => `<section class="band sand" aria-labelledby="founder"><div class="wrap founder">
  <div class="founder-photo">${img('founder', t.founder.name)}</div>
  <div><h2 id="founder" class="small">${t.founder.h}</h2><p class="quote">${t.founder.q}</p><p>${t.founder.p}</p><p class="sig"><b>${t.founder.name}</b><span>${t.founder.role}</span></p></div>
</div></section>`,
  plans: (t, u, x) => `<section class="band wrap split" aria-labelledby="plans"><div>${head(t.plans, 'plans')}<p class="free">${t.plans.free}<br><a href="${url('/connect#form')}">${t.plans.freeA}</a></p></div>
  <div class="plans">${t.plans.items.map(([a, b, l], i) => `<article class="plan${i ? ' plan-top' : ''}"><h3>${a}</h3><p class="price"><b>${b}</b> ${t.plans.cur} <span>${t.plans.per}</span></p><ul>${l.map(x => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul><a class="btn ${i ? 'btn-light' : 'btn-line'}" href="${url('/join?plan=' + a.toLowerCase() + '#form')}" aria-label="${t.plans.apply} ${a}">${t.plans.apply}</a></article>`).join('')}</div>
</section>`,
  events: (t, u, x) => `<section class="band wrap flush" data-until="${EVENT_END}" aria-labelledby="events"><div class="head row"><h2 id="events">${t.event.h}</h2><a class="more" href="${url('/events')}">${u.all} ${I.arrow}</a></div>
  <a class="event" href="${url('/spark2impact')}"><img src="assets/img/api-a.webp" alt="" width="1200" height="675" loading="lazy"><div><p class="status">${t.event.open}</p><h3>${t.event.name}</h3><p>${t.event.p}</p><p class="meta">${t.event.when}<br>${t.event.where}</p><span class="go">${t.event.cta} ${I.arrow}</span></div></a>
</section>`,
  duo: (t, u, x) => `<section class="band wrap duo flush"><div aria-labelledby="expert" role="group"><div class="head row"><h2 id="expert" class="small">${t.expert.h}</h2><a class="more" href="${url('/experts')}">${u.all} ${I.arrow}</a></div>
  <div class="person">${img('api-b', '')}<div><h3>${t.expert.name}</h3><p>${t.expert.p}</p><a href="${LINKEDIN}" rel="noopener">${t.expert.link}${I.out}</a></div></div></div>
  <div aria-labelledby="partners" role="group"><div class="head"><h2 id="partners" class="small">${t.partners.h}</h2></div>${t.partners.items.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}</div>
</section>`,
  final: (t, u, x) => `<section class="final"><div class="wrap"><div><h2>${t.final.h}</h2><p>${t.final.p}</p></div><div class="actions"><a class="btn btn-light" href="${url('/join')}">${u.join}</a><a class="btn btn-ghost" href="${url('/events')}">${t.hero.second}</a></div></div></section>`
};

function nav(t, x) { return [[x.about.h, '/about'], [x.names.eco, '/ecosystem'], [x.names.programs, '/programs'], [x.events.h, '/events'], ['Connect', '/connect'], [x.contact.h, '/contact']]; }
function countdown(x) { return `<span class="count" data-start="${EVENT_START}" data-live="${x.events.live}" hidden>${x.events.starts} <b></b></span>`; }
// Who each programme is for, as listed on the profile cards (0 student, 1 graduate, 2 entrepreneur, 3 expert).
const FOR = [[0, 3], [1], [2, 3], [0, 1], [], [2], [0], []];
function flags(t, x, tags) { return `<ul class="flags">${t.flag.items.map(([a, b, alt, n], i) => `<li data-for="${FOR[i].join(' ')}">${n ? `<div class="ph">${img(n, alt)}</div>` : `<div class="ph hundred"><b data-to="100">100</b><span>${t.flag.hundred}</span></div>`}<div><h3><bdi>${a}</bdi></h3><p>${b}</p>${tags && FOR[i].length ? `<p class="for">${x.programs.forWho}${t.lang === 'ar' ? '' : ' '}: ${FOR[i].map(k => t.paths.items[k][0]).join(t.lang === 'ar' ? '، ' : ', ')}</p>` : ''}</div></li>`).join('')}</ul>`; }

const intro = s => `<section class="intro sand"><div class="wrap"><h1>${s.h}</h1><p class="lead">${s.p}</p></div></section>`;
const field = (f, id, label, { type = 'text', req = true, auto = '', area } = {}) => `<div class="field"><label for="${id}">${label}${req ? '' : ` <span>(${f.opt})</span>`}</label>${area ? `<textarea id="${id}" name="${id}" rows="5" maxlength="500"${req ? ' required' : ''} aria-describedby="${id}-e ${id}-c"></textarea><span class="chars" id="${id}-c">0 / 500</span>` : `<input id="${id}" name="${id}" type="${type}"${req ? ' required' : ''}${auto ? ` autocomplete="${auto}"` : ''}${type === 'email' || type === 'tel' ? ' dir="ltr"' : ''} aria-describedby="${id}-e">`}<p class="err" id="${id}-e" hidden></p></div>`;
const form = (x, kind, title, fields, note = '') => { const f = x.f; return `<section class="band wrap split" id="form"><div class="stick"><h2>${title}</h2><p class="demo">${f.demo}</p>${note}</div>
  <div><form novalidate data-kind="${kind}" data-req="${f.eReq}" data-mail="${f.eMail}" data-tel="${f.eTel}" data-check="${f.eCheck}">${fields}<button class="btn btn-main" type="submit">${f.send}</button></form>
  <div class="done" tabindex="-1" hidden><h3>${f.okH}</h3><p>${f.ok}</p><div class="actions"><a class="btn btn-main" href="${url('/member')}">${f.see}</a><button class="btn btn-line" type="button" data-again>${f.again}</button></div></div></div></section>`; };
const cols = (items, n = 'three') => `<ul class="cols ${n}">${items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>`;
const ANCHOR = [['talent'], ['career'], ['entrepreneurship'], ['leadership', 'impact'], ['networking']];
const S = sections;

const pages = {
  home: (t, u, x) => Object.keys(S).map(k => S[k](t, u, x)).join('\n\n'),
  about: (t, u, x) => intro(x.about) + S.about(t, u, x) + S.values(t, u, x) + S.journey(t, u, x) + S.founder(t, u, x) + S.final(t, u, x),
  ecosystem: (t, u, x) => intro(x.eco) + S.eco(t, u, x) + `<section class="band wrap split flush"><h2>${x.eco.ph}</h2><ol class="pillars">${x.eco.pillars.map(([a, b], i) => `<li id="pillar-${ANCHOR[i][0]}">${ANCHOR[i][1] ? `<span id="pillar-${ANCHOR[i][1]}"></span>` : ''}<h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>` + S.train(t, u, x) + S.final(t, u, x),
  programs: (t, u, x) => { const p = x.programs; return intro(p) + `<section class="band wrap" aria-label="${p.h}"><div class="filters" data-filters><fieldset><legend>${p.filter}</legend>${[p.all, ...t.paths.items.map(i => i[0])].map((l, i) => `<label><input type="radio" name="profile" value="${i ? i - 1 : ''}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset><div class="field"><label for="q">${p.search}</label><input id="q" type="search"></div></div>
  <p class="found" role="status" data-one="${p.one}" data-many="${p.many}"></p>${flags(t, x, true)}<div class="none" hidden><p>${p.none}</p><button class="btn btn-line" type="button" data-reset>${p.reset}</button></div></section>` + S.final(t, u, x); },
  events: (t, u, x) => intro(x.events) + S.events(t, u, x).replace(' flush"', '"').replace(/<a class="more".*?<\/a>/, countdown(x)) + S.life(t, u, x),
  spark2impact: (t, u, x) => { const e = x.event; return `<section class="intro sand"><div class="wrap"><p class="status">${t.event.open}</p><h1>${t.event.name}</h1><p class="lead">${e.lead}</p>${countdown(x)}<div class="actions"><a class="btn btn-main" href="spark2impact.ics" download>${e.cal}</a><button class="btn btn-line" type="button" data-share data-copied="${e.copied}">${e.share}</button></div></div></section>
<section class="band wrap split"><div><h2>${e.factsH}</h2><dl class="facts">${e.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><img class="poster" src="assets/img/api-a.webp" alt="" width="1200" height="675"></section>
<section class="band wrap flush"><div class="head"><h2>${e.stepsH}</h2></div>${cols(e.steps)}<p class="closed">${e.closed} <a href="${url('/programs')}">${x.names.programs}</a></p></section>`; },
  experts: (t, u, x) => intro(x.experts) + `<section class="band wrap founder"><div class="founder-photo">${img('founder', t.expert.name)}</div><div><h2>${t.expert.name}</h2><p class="lead">${t.expert.p}</p><ul class="rows plain">${x.experts.facts.map(i => `<li><div>${i}</div></li>`).join('')}</ul><a class="more" href="${LINKEDIN}" rel="noopener">${t.expert.link} ${I.out}</a></div></section>` + S.final(t, u, x),
  join: (t, u, x) => { const f = x.f, P = t.plans; return intro(x.join) + S.plans(t, u, x) + `<section class="band wrap flush">${cols(x.join.steps)}</section>` + form(x, 'join', x.join.form,
    `<fieldset class="pick"><legend>${x.join.plan}</legend>${P.items.map(([a, b], i) => `<label><input type="radio" name="plan" value="${a}"${i ? '' : ' checked'}><span><b>${a}</b> ${b} ${P.cur} ${P.per}</span></label>`).join('')}</fieldset>` + field(f, 'name', f.name, { auto: 'name' }) + field(f, 'email', f.email, { type: 'email', auto: 'email' }) + field(f, 'phone', f.phone, { type: 'tel', auto: 'tel' }) + field(f, 'city', f.city, { auto: 'address-level2' }) + field(f, 'why', f.why, { req: false, area: true }) + `<div class="field"><label class="check"><input type="checkbox" name="adult" id="adult" required aria-describedby="adult-e"><span>${f.adult}</span></label><p class="err" id="adult-e" hidden></p></div>`); },
  connect: (t, u, x) => { const f = x.f; return intro(x.connect) + `<section class="band wrap split"><p class="big">${x.connect.body}</p>${img('roundtable', t.flag.items[7][2]).replace('<img', '<img class="poster"')}</section>` + form(x, 'connect', x.connect.form, field(f, 'name', f.name, { auto: 'name' }) + field(f, 'email', f.email, { type: 'email', auto: 'email' }) + field(f, 'phone', f.wa, { type: 'tel', req: false, auto: 'tel' }), `<p class="demo">${x.connect.note}</p>`).replace('class="band', 'class="flush band'); },
  contact: (t, u, x) => { const f = x.f, c = x.contact; return intro(c) + form(x, 'contact', c.form, `<fieldset class="pick"><legend>${c.subject}</legend>${c.subjects.map((s, i) => `<label><input type="radio" name="subject" value="${s}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('')}</fieldset>` + field(f, 'name', f.name, { auto: 'name' }) + field(f, 'email', f.email, { type: 'email', auto: 'email' }) + field(f, 'org', f.org, { req: false, auto: 'organization' }) + field(f, 'msg', f.msg, { area: true }), `<p class="demo"><bdi>${t.address}</bdi></p>`); },
  member: (t, u, x) => { const m = x.member; return intro(m) + `<section class="band wrap split" data-member data-steps='${JSON.stringify(t.journey.items).replace(/'/g, '&#39;')}' data-labels='${JSON.stringify(m).replace(/'/g, '&#39;')}'><div><h2>${m.track}</h2><p class="demo" data-pos></p><progress max="8" value="1" aria-label="${m.track}"></progress><ol class="track">${t.journey.items.map((s, i) => `<li><button type="button" data-step="${i}"><span>${i + 1}</span>${s[0]}</button></li>`).join('')}</ol></div>
  <div><article class="plan now" aria-live="polite"><p class="who"></p><h3></h3><p class="what"></p><p class="after"></p><div class="actions"><button class="btn btn-main" type="button" data-move="1">${m.next}</button><button class="btn btn-line" type="button" data-move="-1">${m.prev}</button></div></article>
  <div class="saved"><h2 class="small">${m.saved}</h2><ul class="rows plain" data-saved></ul><div data-empty><p>${m.empty}</p><a class="btn btn-line" href="${url('/join#form')}">${m.start}</a></div><button class="btn btn-line" type="button" data-wipe hidden>${m.del}</button></div></div></section>`; }
};
const heading = { home: null, about: 'about', ecosystem: 'eco', programs: 'programs', events: 'events', experts: 'experts', join: 'join', connect: 'connect', contact: 'contact', member: 'member' };

function render(t, x, key) {
  lang = t.lang; const u = t.ui, h = heading[key] && x[heading[key]];
  const title = key === 'home' ? t.title : `${h ? h.h : t.event.name} | INSPAIRX Career Club`, desc = key === 'home' ? t.desc : h ? h.p : x.event.lead;
  const extra = key !== 'spark2impact' ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: t.event.name, startDate: EVENT_START, endDate: EVENT_END, eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode', location: { '@type': 'Place', name: 'Casablanca', address: 'Casablanca, MA' }, organizer: { '@type': 'Organization', name: 'INSPAIRX Career Club', url: SITE }, url: SITE + '/' + file(key) })}</script>\n`;
  const body = pages[key](t, u, x); lang = t.other.lang; const other = file(key); lang = t.lang;
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#2a0d4a">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="https://www.inspairx.club/share/club.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.png">
<link rel="preload" href="assets/fonts/plex-${t.lang === 'ar' ? 'ar' : 'la'}-500.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{var s=localStorage.getItem('icc-theme');if(s)document.documentElement.dataset.theme=s;else if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="stylesheet" href="styles.css">
<script src="app.js" defer></script>
${extra}</head>
<body id="top">
<a class="skip" href="#main">${u.skip}</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="${url('/')}" aria-label="INSPAIRX Career Club"><img class="mark-l" src="assets/img/mark-purple.png" alt="" width="30" height="36"><img class="mark-d" src="assets/img/mark-cream.png" alt="" width="30" height="36"><span><b>INSPAIRX</b> Career Club</span></a>
  <button class="tool burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${u.menu}">${I.menu}</button>
  <div class="menu" id="menu">
    <nav aria-label="${u.nav}">${nav(t, x).map(([l, h]) => `<a href="${url(h)}"${h === '/' + key || (h === '/events' && key === 'spark2impact') ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
    <div class="tools"><button class="tool" type="button" data-theme-toggle aria-pressed="false" title="${u.theme}" aria-label="${u.theme}">${I.theme}</button><a class="quiet" data-lang href="${other}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a><a class="quiet" href="${url('/member')}">${x.names.member}</a></div>
  </div>
  <a class="btn btn-main btn-sm" href="${url('/join')}">${u.join}</a>
</div></header>

<main id="main" tabindex="-1">
${body}
</main>

<footer class="foot"><div class="wrap"><div class="foot-top"><p><b>INSPAIRX Career Club</b><br><bdi>${t.address}</bdi></p><nav aria-label="${u.footnav}">${[[x.names.join, '/join'], ...nav(t, x), [x.names.experts, '/experts'], [x.names.member, '/member']].map(([l, h]) => `<a href="${url(h)}">${l}</a>`).join('')}</nav></div><div class="foot-end"><p class="legal">${t.legal}</p><a href="#top">${u.top}</a></div></div></footer>
<dialog class="lb" aria-label="${t.life.h}"><button class="tool" type="button" data-lb="close" aria-label="${x.lb.close}">${I.x}</button><figure><img alt=""><figcaption></figcaption></figure><div><button class="tool" type="button" data-lb="-1" aria-label="${x.lb.prev}">${I.back}</button><button class="tool" type="button" data-lb="1" aria-label="${x.lb.next}">${I.arrow}</button></div></dialog>
<p class="toast" role="status"></p>
</body>
</html>
`;
}
let n = 0;
for (const l of ['ar', 'fr']) for (const key of Object.keys(pages)) { const html = render(home[l], inner[l], key); lang = l; writeFileSync(new URL(file(key), here), html); n++; }
writeFileSync(new URL('spark2impact.ics', here), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//INSPAIRX Career Club//FR', 'BEGIN:VEVENT', 'UID:spark2impact-2027@inspairx', 'DTSTAMP:20261231T120000Z', 'DTSTART:20270104T194500Z', 'SUMMARY:Spark2Impact', 'LOCATION:Casablanca', 'DESCRIPTION:4 - 30.01.2027', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'));
console.log('Built ' + n + ' pages');
