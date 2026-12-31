// Generates index.html (Arabic) and fr.html (French) from content.mjs. No dependencies.
import { writeFileSync, readFileSync } from 'node:fs';
import { ar, fr } from './content.mjs';
const SITE = 'https://inspairx-members.vercel.app';
const EVENT = SITE + '/events/3e37cffe-440f-47aa-b214-83bbc97e3c98';
const EVENT_END = '2027-01-30T12:46:00+01:00';
const LINKEDIN = 'https://www.linkedin.com/in/ayoubaitelmaalem';
const url = p => /^(http|#)/.test(p) ? p : SITE + p;
const here = new URL('.', import.meta.url);

// Intrinsic size, read from the WebP header, so images never shift the layout.
const size = n => { const b = readFileSync(new URL(`assets/img/${n}.webp`, here)); const t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; };
const img = (n, alt, eager) => { const [w, h] = size(n); return `<img src="assets/img/${n}.webp" alt="${alt}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`; };

const svg = (d, c = '') => `<svg class="icon ${c}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 'flip'), out: svg('<path d="M7 17 17 7M8 7h9v9"/>', 'flip'), check: svg('<path d="m5 12 5 5 9-10"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 'i-open') + svg('<path d="m6 6 12 12M18 6 6 18"/>', 'i-close'),
  theme: svg('<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>', 'i-moon') + svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>', 'i-sun') };
const head = (s, id) => `<div class="head"><h2 id="${id}">${s.h}</h2>${s.p ? `<p>${s.p}</p>` : ''}</div>`;

const page = t => { const u = t.ui; return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.desc}">
<meta name="theme-color" content="#2a0d4a">
<meta property="og:type" content="website">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.desc}">
<meta property="og:image" content="https://www.inspairx.club/share/club.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.png">
<link rel="preload" href="assets/fonts/plex-${t.lang === 'ar' ? 'ar' : 'la'}-500.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{var s=localStorage.getItem('icc-theme');if(s)document.documentElement.dataset.theme=s;else if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="stylesheet" href="styles.css">
<script src="app.js" defer></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: t.event.name, startDate: '2027-01-04T20:45:00+01:00', endDate: EVENT_END, eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode', location: { '@type': 'Place', name: 'Casablanca', address: 'Casablanca, MA' }, organizer: { '@type': 'Organization', name: 'INSPAIRX Career Club', url: SITE }, url: EVENT })}</script>
</head>
<body id="top">
<a class="skip" href="#main">${u.skip}</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="${t.file}" aria-label="INSPAIRX Career Club"><img class="mark-l" src="assets/img/mark-purple.png" alt="" width="30" height="36"><img class="mark-d" src="assets/img/mark-cream.png" alt="" width="30" height="36"><span><b>INSPAIRX</b> Career Club</span></a>
  <button class="tool burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${u.menu}">${I.menu}</button>
  <div class="menu" id="menu">
    <nav aria-label="${u.nav}">${t.nav.map(([l, h]) => `<a href="${url(h)}">${l}</a>`).join('')}</nav>
    <div class="tools"><button class="tool" type="button" data-theme-toggle aria-pressed="false" title="${u.theme}" aria-label="${u.theme}">${I.theme}</button><a class="quiet" href="${t.other.file}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a><a class="quiet" href="${url('/login')}">${u.login}</a></div>
  </div>
  <a class="btn btn-main btn-sm" href="${url('/join')}">${u.join}</a>
</div></header>

<main id="main" tabindex="-1">
<section class="hero">
  <div class="hero-text"><p class="motto" lang="en" dir="ltr">Be the future you want</p><h1>${t.hero.h}</h1><p class="lead">${t.hero.p}</p>
    <div class="actions"><a class="btn btn-light" href="${url('/join')}">${u.join}</a><a class="btn btn-ghost" href="${url('/events')}">${t.hero.second}</a></div></div>
  <div class="hero-photo">${img('meeting-1', t.hero.alt, true)}</div>
</section>
<aside class="next" data-until="${EVENT_END}" aria-label="${t.event.label}"><a class="wrap" href="${EVENT}"><span class="next-label">${t.event.label}</span><b>${t.event.name}</b><span>${t.event.when}</span><span class="next-where">${t.event.where}</span><span class="status">${t.event.open}</span><span class="go">${t.event.cta} ${I.arrow}</span></a></aside>

<section class="band wrap" aria-labelledby="about">
  <div class="split"><h2 id="about">${t.about.h}</h2><p class="big">${t.about.p}</p></div>
  <ul class="cols three">${t.about.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
  <div class="vm">${t.about.vm.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
</section>

<section class="band wrap" aria-labelledby="life">${head(t.life, 'life')}
  <ul class="mosaic">${t.life.items.map(([n, c]) => `<li><figure>${img(n, '')}<figcaption>${c}</figcaption></figure></li>`).join('')}</ul>
</section>

<section class="band sand" aria-labelledby="paths"><div class="wrap">${head(t.paths, 'paths')}
  <div class="tabs" role="tablist" aria-labelledby="paths">${t.paths.items.map((p, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${p[0]}</button>`).join('')}</div>
  ${t.paths.items.map((p, i) => `<div class="panel" role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}"${i ? ' data-off' : ''}><div class="panel-photo">${img(p[4], p[5])}</div><div class="panel-text"><p class="who">${p[0]}</p><h3>${p[1]}</h3><p>${p[2]}</p><h4>${u.programmes}</h4><ul>${p[3].map(x => `<li><bdi>${x}</bdi></li>`).join('')}</ul></div></div>`).join('\n  ')}
</div></section>

<section class="band wrap split" aria-labelledby="eco"><div class="stick">${head(t.eco, 'eco')}</div>
  <ul class="rows">${t.eco.items.map(([a, b, h]) => { const c = `<b><bdi>${a}</bdi></b><span>${b}</span>`; return `<li>${h ? `<a href="${h}" rel="noopener">${c}${I.out}</a>` : `<div>${c}</div>`}</li>`; }).join('')}</ul>
</section>

<section class="band wrap split flush" aria-labelledby="build"><h2 id="build">${t.build.h}</h2>
  <ul class="links">${t.build.items.map(([a, k]) => `<li><a href="${url('/programs?pillar=' + k)}">${a}${I.arrow}</a></li>`).join('')}</ul>
</section>

<section class="band wrap" aria-labelledby="values">${head(t.values, 'values')}
  <ul class="cols five">${t.values.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
</section>

<section class="band plum" aria-labelledby="journey"><div class="wrap">${head(t.journey, 'journey')}
  <ol class="stairs">${t.journey.items.map(([a, b, c], i) => `<li style="--i:${i}"><span class="n">${i + 1}</span>${i === 7 ? '<img class="star" src="assets/img/mark-cream.png" alt="" width="50" height="60" loading="lazy">' : ''}<h3>${a}</h3><p><span>${b}</span> <span>${c}</span></p></li>`).join('')}</ol>
</div></section>

<section class="band wrap" aria-labelledby="flag">${head(t.flag, 'flag')}
  <ul class="flags">${t.flag.items.map(([a, b, alt, n]) => `<li>${n ? `<div class="ph">${img(n, alt)}</div>` : `<div class="ph hundred"><b>100</b><span>${t.flag.hundred}</span></div>`}<div><h3><bdi>${a}</bdi></h3><p>${b}</p></div></li>`).join('')}</ul>
</section>

<section class="band wrap flush" aria-labelledby="train">${head(t.train, 'train')}
  <ul class="cols three">${t.train.items.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
</section>

<section class="band sand" aria-labelledby="founder"><div class="wrap founder">
  <div class="founder-photo">${img('founder', t.founder.name)}</div>
  <div><h2 id="founder" class="small">${t.founder.h}</h2><p class="quote">${t.founder.q}</p><p>${t.founder.p}</p><p class="sig"><b>${t.founder.name}</b><span>${t.founder.role}</span></p></div>
</div></section>

<section class="band wrap split" aria-labelledby="plans"><div>${head(t.plans, 'plans')}<p class="free">${t.plans.free}<br><a href="${url('/join')}">${t.plans.freeA}</a></p></div>
  <div class="plans">${t.plans.items.map(([a, b, l], i) => `<article class="plan${i ? ' plan-top' : ''}"><h3>${a}</h3><p class="price"><b>${b}</b> ${t.plans.cur} <span>${t.plans.per}</span></p><ul>${l.map(x => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul><a class="btn ${i ? 'btn-light' : 'btn-line'}" href="${url('/join')}" aria-label="${t.plans.apply} ${a}">${t.plans.apply}</a></article>`).join('')}</div>
</section>

<section class="band wrap flush" data-until="${EVENT_END}" aria-labelledby="events"><div class="head row"><h2 id="events">${t.event.h}</h2><a class="more" href="${url('/events')}">${u.all} ${I.arrow}</a></div>
  <a class="event" href="${EVENT}"><img src="assets/img/api-a.webp" alt="" width="1200" height="675" loading="lazy"><div><p class="status">${t.event.open}</p><h3>${t.event.name}</h3><p>${t.event.p}</p><p class="meta">${t.event.when}<br>${t.event.where}</p><span class="go">${t.event.cta} ${I.arrow}</span></div></a>
</section>

<section class="band wrap duo flush"><div aria-labelledby="expert" role="group"><div class="head row"><h2 id="expert" class="small">${t.expert.h}</h2><a class="more" href="${url('/experts')}">${u.all} ${I.arrow}</a></div>
  <div class="person">${img('api-b', '')}<div><h3>${t.expert.name}</h3><p>${t.expert.p}</p><a href="${LINKEDIN}" rel="noopener">${t.expert.link}${I.out}</a></div></div></div>
  <div aria-labelledby="partners" role="group"><div class="head"><h2 id="partners" class="small">${t.partners.h}</h2></div>${t.partners.items.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}</div>
</section>

<section class="final"><div class="wrap"><div><h2>${t.final.h}</h2><p>${t.final.p}</p></div><div class="actions"><a class="btn btn-light" href="${url('/join')}">${u.join}</a><a class="btn btn-ghost" href="${url('/events')}">${t.hero.second}</a></div></div></section>
</main>

<footer class="foot"><div class="wrap"><div class="foot-top"><p><b>INSPAIRX Career Club</b><br><bdi>${t.address}</bdi></p><nav aria-label="${u.footnav}">${t.nav.map(([l, h]) => `<a href="${url(h)}">${l}</a>`).join('')}</nav></div><div class="foot-end"><p class="legal">${t.legal}</p><a href="#top">${u.top}</a></div></div></footer>
</body>
</html>
`; };
for (const t of [ar, fr]) writeFileSync(new URL(t.file, here), page(t));
console.log('Built index.html and fr.html');
